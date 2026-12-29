"""Build and verify the two ad hoc signed Deskling.app ZIPs on macOS."""
import argparse
import plistlib
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from portable import DIST, ROOT, VERSION, app_payload, digest, runtime

IDENTIFIER = "io.github.wangyeqianger.deskling.community"
NUMERIC_VERSION = VERSION.split("-")[0]


def run(*args):
    subprocess.run(args, check=True)


def customize(bundle, identifier):
    name = bundle.stem.replace("Electron", "Deskling", 1)
    contents = bundle / "Contents"
    executable = contents / "MacOS" / bundle.stem
    executable.rename(executable.with_name(name))
    plist = contents / "Info.plist"
    info = plistlib.loads(plist.read_bytes())
    info.update(CFBundleIdentifier=identifier, CFBundleName=name, CFBundleDisplayName=name,
                CFBundleExecutable=name, CFBundleShortVersionString=NUMERIC_VERSION,
                CFBundleVersion=NUMERIC_VERSION)
    if identifier == IDENTIFIER:
        # The default app and its integrity entry are replaced by our local files.
        info.pop("ElectronAsarIntegrity", None)
        info.pop("NSAppTransportSecurity", None)
        for key in list(info):
            if key.endswith("UsageDescription"):
                del info[key]
        info.update(CFBundleIconFile="Deskling.icns",
                    LSApplicationCategoryType="public.app-category.entertainment")
    plist.write_bytes(plistlib.dumps(info))
    return bundle.rename(bundle.with_name(name + ".app"))


def sign(path):
    # Seal the bundle for integrity checks. No Developer ID or notarization.
    run("/usr/bin/codesign", "--force", "--sign", "-", "--timestamp=none", path)


def build(arch, cache, output):
    original = runtime(arch, cache, "darwin")
    destination = output / f"Deskling-{VERSION}-macos-{arch}.zip"
    print(f"Building {destination.name}", flush=True)
    work = output / arch
    run("/usr/bin/ditto", "-x", "-k", original, work)
    app = customize(work / "Electron.app", IDENTIFIER)
    contents = app / "Contents"
    resources = contents / "Resources"
    (resources / "default_app.asar").unlink()
    (resources / "electron.icns").unlink()
    shutil.copyfile(ROOT / "assets/Deskling.icns", resources / "Deskling.icns")
    for name in ["LICENSE", "LICENSES.chromium.html"]:
        shutil.copyfile(work / name, resources / name)
    for name, data in app_payload():
        target = resources / "app" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)

    # Sign nested code first so the outer signature covers the final bundle.
    frameworks = contents / "Frameworks"
    for role in ("", "GPU", "Plugin", "Renderer"):
        suffix = f" ({role})" if role else ""
        identifier = IDENTIFIER + ".helper" + ("." + role if role else "")
        sign(customize(frameworks / f"Electron Helper{suffix}.app", identifier))
    electron = frameworks / "Electron Framework.framework/Versions/A"
    for path in [*sorted((electron / "Libraries").glob("*.dylib")),
                 *sorted((electron / "Helpers").iterdir()),
                 frameworks / "Squirrel.framework/Versions/A/Resources/ShipIt"]:
        sign(path)
    for framework in sorted(frameworks.glob("*.framework")):
        sign(framework)
    sign(app)
    run("/usr/bin/ditto", "-c", "-k", "--norsrc", "--noextattr", "--noacl",
        "--keepParent", app, destination)
    # Validate the distributed layout, including framework symlinks and modes.
    extracted = work / "check"
    run("/usr/bin/ditto", "-x", "-k", destination, extracted)
    final = extracted / "Deskling.app"
    run("/usr/bin/codesign", "--verify", "--deep", "--strict", final)
    cpu = "x86_64" if arch == "x64" else "arm64"
    run("/usr/bin/lipo", final / "Contents/MacOS/Deskling", "-verify_arch", cpu)
    return destination


def main():
    if sys.platform != "darwin":
        raise SystemExit("Use macOS with the Xcode Command Line Tools.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime-dir", type=Path, default=DIST / "electron-cache")
    args = parser.parse_args()
    DIST.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DIST) as scratch:
        work = Path(scratch)
        packages = [build(arch, args.runtime_dir, work) for arch in ("arm64", "x64")]
        checks = work / "SHA256SUMS-macos.txt"
        checks.write_text("".join(f"{digest(p)}  {p.name}\n" for p in packages), encoding="ascii")
        for path in [*packages, checks]:
            path.replace(DIST / path.name)
        print((DIST / checks.name).read_text(encoding="ascii"), end="")


if __name__ == "__main__":
    main()
