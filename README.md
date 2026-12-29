# Deskling

[简体中文](README.zh-CN.md) · [Download source](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip) · [Windows setup](#windows) · [Photo guide](docs/photos.md) · [Photo cases](docs/cases.md) · [Modeling API](AGENTS.md)

**Turn a few photos of your pet into a tiny 3D desktop companion with your own AI.** A lopsided eye patch, a white paw, a curled tail. Choose the details you want to recognize even at 200 pixels.

![Detective Pikachu waves on the left, Milk Bean hops in the middle and Lazy Goat cups his cheeks on the right](docs/media/showcase.webp)

**Milk Bean** is the default pet in this project. Pikachu, Lazy Goat and the lightning effect are custom demos. The download does not include those two character models or the effect.

<details>
<summary>Watch Pikachu's Thunderbolt crack the screen (contains flashes)</summary>

![Lightning jumps from Pikachu's cheeks and cracks spread across the screen before fading away](docs/media/thunderbolt.webp)

</details>

## Try it in a browser

1. [Download the ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip) and extract it. Open **`index.html`** locally in a browser with WebGL 2. No install or API key needed. For a pet that floats above your other windows, follow the [desktop steps](#run-on-your-desktop).
2. Click Milk Bean’s name in the top left to switch to Helmet, Stanley, Ink or Miso. Stroke the forehead, drag, spin, or put your pet to sleep. Click **Desktop size** to see how the details read at 200 × 200.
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

**Export JSON** downloads `my-pet.json`. Keep a copy before importing another pet. The studio remembers one custom profile when local storage is available. If you have switched to Milk Bean, switch back to your custom name to export it.

![Deskling studio showing Miso, fixed camera views and photo instructions](docs/media/studio.png)

## Run on your desktop

### macOS

Install [Node.js](https://nodejs.org/en/download) 22.12+ with npm. Open a terminal in the extracted folder containing `package.json` and run the [launch commands](#launch-commands).

### Windows

This source release has no standalone `.exe` installer. Skip setup if you only want the browser preview.

1. Download the [Node.js LTS Windows installer](https://nodejs.org/en/download) (`.msi`, version 22.12 or later). Keep npm selected.
2. In File Explorer, open the extracted `Deskling-main` folder containing `package.json`. Type `cmd` in the address bar and press Enter.
3. Run the commands below in Command Prompt. Wait for the first one to finish before entering the second.

### Launch commands

```sh
npm ci
npm start
```

Stay online during setup. The first `npm start` downloads the Electron runtime. Leave the terminal open and look for your pet near the bottom right of the primary screen. For later launches, run just `npm start` in the same folder.

Right-click your pet and choose **Import JSON…** to load `my-pet.json`. The desktop app and browser have separate local storage. **Each desktop import replaces the previous custom pet. Keep the original JSON file.** Use the same menu to switch, spin, sleep, reload after editing code, or quit. Press Escape while the desktop pet is focused to exit.

The Mac desktop entry has been tested on Apple silicon in a hidden Electron window. You can run the logic tests locally with `npm test`. Windows still needs a [hands-on desktop check](CONTRIBUTING.md#desktop-checklist).

## What to expect

- The JSON route makes a stylized 3D character from a fixed set of shapes and marking positions. Fine stripes, asymmetric ear shapes and complex anatomy are better suited to the code route. Results depend on the photos and assistant.
- Deskling runs locally. It has no photo upload or AI service. Any photos you send to your assistant are handled by that provider. Remove personal details before sharing.
- Profiles are data, limited to 16 KiB. Only use JavaScript files you have reviewed and trust. If an import fails, send the JSON and the exact error back to your AI for repair.
- The MIT license covers the code. Third-party characters depicted in the two custom demos are excluded.

[More pets in motion](docs/media/deskling.gif) · [Contribute](CONTRIBUTING.md) · [Release notes](CHANGELOG.md) · [MIT license](LICENSE)
