"""Build the Windows portable ZIPs from pinned, verified Electron binaries."""
import argparse
import hashlib
import json
import shutil
import tempfile
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
PKG = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
VERSION = PKG["version"]
ELECTRON = PKG["devDependencies"]["electron"]

# Only ship the files loaded by the desktop app and the local web studio.
# Avoid copying personal photos, workshop profiles or other working files.
FILES = [
    "desktop.cjs", "preload.cjs", "index.html", "boot.js", "studio.css",
    "studio.js", "renderer.js", "play.js", "kit.js", "profile.js", "pet.js",
    "characters/pikachu.js", "characters/lamb.js", "characters/NOTICE.txt",
    "effects/glass.js", "effects/volt.js",
    "examples/miso.json", "examples/toast.json", "examples/calico.json",
    "examples/corgi.json", "examples/lop.json", "LICENSE",
]
RENAME = {"electron.exe": "Deskling.exe", "electron_wer.dll": "Deskling_wer.dll"}


def digest(path):
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(block)
    return sha.hexdigest()


def runtime(arch, cache, platform="win32"):
    filename = f"electron-v{ELECTRON}-{platform}-{arch}.zip"
    manifest = ROOT / "node_modules/electron/checksums.json"
    if not manifest.is_file():
        raise SystemExit("Run npm ci first to install the pinned Electron checksums.")
    expected = json.loads(manifest.read_text(encoding="utf-8"))[filename]
    cache.mkdir(parents=True, exist_ok=True)
    target = cache / filename
    if not target.exists():
        url = f"https://github.com/electron/electron/releases/download/v{ELECTRON}/{filename}"
        with tempfile.TemporaryDirectory(dir=cache) as scratch:
            temporary = Path(scratch) / filename
            with urllib.request.urlopen(url, timeout=120) as response, temporary.open("wb") as out:
                shutil.copyfileobj(response, out)
            if digest(temporary) != expected:
                raise SystemExit(f"Invalid Electron download: {filename}")
            temporary.replace(target)
    if digest(target) != expected:
        raise SystemExit(f"Invalid cached runtime: {target}")
    return target


def app_payload():
    """Share the same allowlisted app and minimal manifest across platforms."""
    for name in FILES:
        source = ROOT / name
        if source.resolve() != source or not source.is_file():
            raise SystemExit(f"Invalid application file: {name}")
        yield name, source.read_bytes()
    metadata = {key: PKG[key] for key in ("name", "productName", "version", "main", "license")}
    yield "package.json", (json.dumps(metadata, indent=2) + "\n").encode("utf-8")


def build(arch, cache, output):
    original = runtime(arch, cache)
    destination = output / f"Deskling-{VERSION}-windows-{arch}.zip"
    print(f"Building {destination.name}", flush=True)
    with zipfile.ZipFile(original) as src, zipfile.ZipFile(destination, "w") as out:
        def entry(name):
            # Fixed metadata avoids carrying local paths and timestamps.
            info = zipfile.ZipInfo("Deskling/" + name, date_time=(2000, 1, 1, 0, 0, 0))
            info.create_system = 0
            info.external_attr = 0x20
            info.compress_type = zipfile.ZIP_DEFLATED
            return info

        for name in (*RENAME, "LICENSE", "LICENSES.chromium.html", "resources/default_app.asar"):
            src.getinfo(name)
        for item in src.infolist():
            name = item.filename
            if item.is_dir() or name == "resources/default_app.asar":
                continue
            with src.open(item) as incoming, out.open(entry(RENAME.get(name, name)), "w") as outgoing:
                shutil.copyfileobj(incoming, outgoing, length=1024 * 1024)

        for name, contents in app_payload():
            out.writestr(entry("resources/app/" + name), contents)
        guide = (ROOT / "docs/portable.txt").read_text(encoding="utf-8")
        out.writestr(entry("START-HERE.txt"), guide.replace("\n", "\r\n").encode("utf-8-sig"))
    return destination


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime-dir", type=Path, default=DIST / "electron-cache")
    args = parser.parse_args()
    DIST.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DIST) as scratch:
        work = Path(scratch)
        packages = [build(arch, args.runtime_dir, work) for arch in ("x64", "arm64")]
        checks = work / "SHA256SUMS.txt"
        checks.write_bytes("".join(f"{digest(p)}  {p.name}\n" for p in packages).encode("ascii"))
        for path in [*packages, checks]:
            path.replace(DIST / path.name)
        print((DIST / checks.name).read_text(encoding="ascii"), end="")


if __name__ == "__main__":
    main()
