# Contributing to Deskling

Issues and pull requests are welcome in English or Chinese. 中文反馈和贡献都欢迎。

Trying a new pet? Start with the [photo guide](docs/photos.md) or [中文指南](docs/photos.zh-CN.md). Keep personal photos and exported profiles outside this repository. To share an example, use an animal or character you have permission to share and include only the minimum data needed to reproduce the result.

## Local checks

1. Open `index.html` directly and try both languages. No dev server is required. Check that **Export JSON** is hidden for Milk Bean, Detective Pikachu and Lazy Goat, then select Miso and export its profile.
2. Use Node.js 22.12 or later. Run `npm test` for dependency-free checks of the data, documented examples, poses and simulated desktop controls.
3. After changing any bundled example or the first prompt in either photo guide, run `npm run sync` to refresh `kit.js`. The file lets the browser open everything locally without fetching a file.
4. For desktop changes run `npm ci` then `npm run test:desktop` on a machine with a graphical session. This starts a hidden Electron test window in a temporary profile. Menu selections, cursor positions and the file picker are simulated. The application code and WebGL renderer run in Electron.

The optional [source checks example](docs/source-checks.yml.example) shows how to run the Node tests on Windows and macOS. This repository ships with local checks only. Desktop behavior still needs a graphical session.

## Build the Windows ZIPs

The [portable builder](scripts/portable.py) needs Python 3.9+ and the project’s Node.js toolchain. Users of the finished ZIP need neither. From the repository root run these commands in order.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/portable.py
```

Use `py -3` instead of `python3` if using the Windows Python launcher. The builder verifies both Windows runtimes against the installed Electron checksum manifest, includes only the listed app files and licenses, then writes two ZIPs and `SHA256SUMS.txt` into `dist/`. To use downloaded Electron archives offline, pass `--runtime-dir PATH`. Keep the launcher's matching `Deskling_wer.dll` and the rest of each directory intact.

## Build the macOS ZIPs

On a Mac with Xcode Command Line Tools, Python 3.9+ and the same Node.js toolchain, run the following from the repository root.

```sh
npm ci --ignore-scripts
npm test
python3 scripts/portable_macos.py
```

The [Mac builder](scripts/portable_macos.py) verifies the pinned runtimes and uses the same app files as the Windows builder. It signs nested code and the app ad hoc, then unpacks both archives and verifies their signatures and architectures. Find the Apple silicon and Intel ZIPs and `SHA256SUMS-macos.txt` in `dist/`. Use `--runtime-dir PATH` to supply a cache of Electron ZIPs. Ad hoc signing checks bundle integrity only. It provides no Developer ID or Apple notarization.

## Desktop checklist

Use a fresh extracted copy and report the OS, CPU, ZIP filename or source version, and display scaling.

- [ ] Unzip the [Mac](docs/start.md#macos) or [Windows](docs/start.md#windows) build for your processor. Double-click `Deskling.app` or `Deskling.exe` with the network disconnected. If the OS blocks startup, report the message and keep protections enabled. For a source build, run `npm ci` and `npm start` online. Look for one transparent character near the lower right and check clicks around the edges.
- [ ] Right-click and cycle through all seven pets. Open the menu again after each switch. Test sleep, wake and spin with Detective Pikachu and Lazy Goat, then reload and check the selection.
- [ ] Confirm **Thunderbolt** appears only for Detective Pikachu and never starts automatically. **Contains flashes.** If you choose to play it, check that the overlay clears after about 4.6 seconds and that the pet returns to the same position and size. Check dragging and the context menu again.
- [ ] Test cancellation by moving the pointer about 100 points on desktop, pressing Esc with the pet focused or clicking the page in a browser. Check the simplified version with Reduce Motion enabled.
- [ ] Import [examples/toast.json](examples/toast.json) from a source copy. Reload, then quit and reopen. Check that Toast returns. Keep a copy of your current custom JSON before replacing it.
- [ ] Try invalid JSON. The previous model remains usable. Cancel a file picker.
- [ ] Drag across displays if available. Test a second monitor with a different scale and one to the left of the primary display.
- [ ] Quit from the menu. No pet window should remain.

### Windows 实机检查

下载对应处理器的[免安装 ZIP](docs/start.md#windows)，全部解压后，在断网状态下双击 `Deskling.exe`。无需安装 Node.js。

1. 看桌宠周围是否透明，旁边的桌面能否点击。依次切换七个内置形象，尤其是大侦探皮卡丘和懒羊羊。每次切换后再试一次右键，重新加载后检查是否记住选择。
2. 拖动、摸头、转圈、睡觉和唤醒。有多块屏幕时，试着拖过不同缩放比例的屏幕边界。
3. 留好原来的自定义 JSON，再导入 `resources/app/examples/toast.json`，退出再启动，确认它仍在。试一次取消导入。退出时确认没有遗留窗口。
4. 若有问题，请在 Issues 里附上 Windows 版本、处理器、下载包文件名、屏幕缩放比例和复现步骤。截图请遮住私人信息。

「十万伏特」含闪光。确认只有大侦探皮卡丘显示这个选项，不会自动播放。若选择测试，检查约 4.6 秒后裂纹是否消失、位置和大小是否恢复、拖动和右键是否正常。移开鼠标约 100 点或在桌宠有焦点时按 Esc 试试中断。开启系统减少动态效果后应播放简化版。

## Project map

| Files | Responsibility |
| --- | --- |
| `pet.js`, `AGENTS.md` | Editable default character and code contract |
| `characters/pikachu.js`, `characters/lamb.js` | Procedural models for Detective Pikachu and Lazy Goat |
| `profile.js`, `examples/` | Strict profile validation and parametric models |
| `index.html`, `studio.css`, `studio.js`, `boot.js` | Bilingual local preview and import/export |
| `renderer.js`, `play.js` | WebGL geometry, materials, motion and interactions |
| `effects/volt.js`, `effects/glass.js` | Thunderbolt animation and cracked-screen overlay |
| `desktop.cjs`, `preload.cjs` | Window, native menus, narrow message bridge |
| `docs/`, `scripts/`, `tests/` | Guides, generated data tooling and checks |

Keep changes focused. Include reproduction steps or screenshots using synthetic or public samples. Check `git diff --cached` for personal paths, photos, credentials and generated runtime files. Never make the JSON import path evaluate code.
