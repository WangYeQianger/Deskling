# Deskling

[简体中文](README.zh-CN.md) · [Windows portable](#windows) · [Mac portable](#macos) · [AI quick start](docs/start.md#english) · [Photo guide](docs/photos.md) · [Photo cases](docs/cases.md)

**Turn a few photos of your pet into a tiny 3D desktop companion with your own AI.** A lopsided eye patch, a white paw, a curled tail. Choose the details you want to recognize even at 200 pixels.

Share this repository link with your assistant to get started. For a guided walkthrough, send this message.

> https://github.com/WangYeQianger/Deskling Read AGENTS.md and docs/start.md. Help me launch Deskling on my computer and switch pets. When I send photos or a description, help me make my own pet.

![Detective Pikachu waves on the left, Milk Bean hops in the middle and Lazy Goat cups his cheeks on the right](docs/media/showcase.webp)

Start with **Milk Bean**, then try **Detective Pikachu** or **Lazy Goat**. All seven built-in pets are available in the browser and both desktop apps. Right-click your desktop pet and choose **Switch pet**, or click the name at the top left of the browser preview.

**Thunderbolt contains flashes.** Only Detective Pikachu can trigger it, and only when you ask. The lightning strikes a temporary overlay. The cracks fade and Pikachu returns to its spot after about 4.6 seconds. Reduce Motion simplifies the effect.

- **Desktop** — Right-click Pikachu and choose **Thunderbolt · Crack screen (flashes)**. To stop early, move the pointer about 100 points or press **Esc** while the pet has focus.
- **Browser** — Click **Thunderbolt**. Click the page or press **Esc** to stop.

<details>
<summary>Watch Thunderbolt crack the screen (contains flashes)</summary>

![Lightning jumps from Pikachu's cheeks and cracks spread across the screen before fading away](docs/media/thunderbolt.webp)

</details>

## Try it in a browser

1. For a floating pet, go straight to the [Mac](#macos) or [Windows](#windows) portable app. To preview in a browser on either platform, [download the source ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip) and extract it. Open **`index.html`** locally in a browser with WebGL 2. No install or API key needed.
2. The picker also includes Miso, Helmet the calico cat, Stanley the corgi and Ink the lop rabbit. Stroke the forehead, drag, spin or put your pet to sleep. Click **Desktop size** to see how the details read at 200 × 200.
3. Select **Try Toast** for a floppy-eared puppy, or choose **Import JSON** to try a profile from [examples](examples). The pet follows the pointer in Live mode. The other views hold still for comparisons.

![Helmet the calico cat, Stanley the corgi and Ink the lop rabbit spin and settle into a nap](docs/media/photo-pets.gif)

**Helmet · Stanley · Ink** are included in the picker. [Compare the three models with nine reference photos](docs/cases.md) or open their [JSON profiles](examples).

## Make your own

| What you have | How to use it |
| --- | --- |
| An AI that accepts images | Pick **3–6 photos** of the same pet. Send the photos and **Copy prompt** text to the AI you choose. [Photo angles and copyable prompt](docs/photos.md#copyable-prompt) |
| A text-only AI or one photo | Fill in the [short description](docs/photos.md#if-your-ai-or-photo-set-has-limits) for missing views. |
| A coding assistant | For unusual shapes or very specific markings, make a copy and ask your assistant to read [AGENTS.md](AGENTS.md) and change only [pet.js](pet.js). |

Paste the reply into **Import JSON** and choose **Use this pet**. Check the front, both sides, back and sleeping pose. If a marking is flipped, send the earlier JSON and a correction to the same chat. [See how four views of Coco translated to a profile](docs/coco.md).

Select your custom pet and click **Export JSON** to download `my-pet.json`. The studio remembers one custom profile when local storage is available. Keep a copy before importing another pet. Milk Bean, Detective Pikachu and Lazy Goat use JavaScript models, so the studio hides **Export JSON** for those three.

![Deskling studio showing Miso, fixed camera views and photo instructions](docs/media/studio.png)

## Run on your desktop

### Windows

1. Download the [Intel / AMD x64 ZIP](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-x64.zip) or the [ARM64 ZIP](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-arm64.zip). Check **Settings → System → About → System type** if unsure. [Release and checksums](docs/start.md#windows)
2. Right-click the ZIP, choose **Extract All**, open the `Deskling` folder and double-click **`Deskling.exe`**. Keep the entire folder together. No Node.js installation is needed.
3. Look for Milk Bean near the bottom right of your screen. Right-click to switch pets. To customize your pet, open **`resources/app/index.html`** in a browser.

This preview awaits native Windows testing and has no Deskling publisher signature. If Windows blocks startup, keep protections enabled and try the browser preview. Settings and the custom profile are stored in `%APPDATA%\Deskling-Community`.

### macOS

1. Requires **macOS 13 or later**. Check **Apple menu → About This Mac** and download the [Apple silicon (M series) ZIP](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-arm64.zip) or [Intel ZIP](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-x64.zip). [Checksums](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/SHA256SUMS-macos.txt)
2. Unzip and double-click **`Deskling.app`**. No Node.js installation is needed. Right-click Milk Bean near the bottom right of your main screen and try **Switch pet**.
3. To use the studio, right-click the app in Finder, choose **Show Package Contents** and open `Contents/Resources/app/index.html` in a browser. Leave the bundle intact.

This preview has an ad hoc signature only. It lacks Developer ID signing and Apple notarization, so macOS may block it on first launch. Keep protections enabled, consult [Apple’s guidance](https://support.apple.com/en-us/102445) or try the browser preview above.

### Run from source (optional)

To edit the code on either platform, [download the source ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip), extract it and install [Node.js LTS](https://nodejs.org/en/download) 22.12+ with npm. Open a terminal in the folder containing `package.json` and run each command in order.

```sh
npm ci
npm start
```

Stay online during setup. The first `npm start` downloads the Electron runtime. Leave the terminal open and look for your pet near the bottom right of the primary screen. For later launches, run just `npm start` in the same folder.

### Desktop controls on both platforms

Right-click your pet and choose **Import JSON…** to load `my-pet.json`. The desktop app and browser have separate local storage. **Each desktop import replaces the previous custom pet. Keep the original JSON file.** Use the same menu to switch, spin, sleep, reload after editing code, or quit. Press Escape while the desktop pet is focused to exit.

Both Mac ZIPs passed launch, pet switching, sleep, spin and quit checks on Apple silicon, using Rosetta for the Intel build. Intel Macs and Windows still need a [hands-on desktop check](CONTRIBUTING.md#desktop-checklist). Run the logic tests locally with `npm test`.

## What to expect

- The JSON route makes a stylized 3D character from a fixed set of shapes and marking positions. Fine stripes, asymmetric ear shapes and complex anatomy are better suited to the code route. Results depend on the photos and assistant.
- Deskling runs locally. It has no photo upload or AI service. Any photos you send to your assistant are handled by that provider. Remove personal details before sharing.
- Profiles are data, limited to 16 KiB. Only use JavaScript files you have reviewed and trust. If an import fails, send the JSON and the exact error back to your AI for repair.
- Deskling is an independent project with no official affiliation with the owners of Detective Pikachu or Lazy Goat. The MIT license covers code only and grants no rights to third-party characters or trademarks.

[More pets in motion](docs/media/deskling.gif) · [Contribute](CONTRIBUTING.md) · [Release notes](CHANGELOG.md) · [MIT license](LICENSE)
