# Deskling · 从链接到桌宠 / From a link to a pet

[中文](#中文) · [English](#english) · [macOS ZIP](#macos) · [Windows ZIP](#windows) · [AI instructions](../AGENTS.md)

## 中文

把下面这段发给自己的 AI。只想先试试时，无需照片。

```text
https://github.com/WangYeQianger/Deskling
请读仓库里的 AGENTS.md 和 docs/start.md，带我试用 Deskling。先打开小奶豆，试一下切换形象。能在我授权的电脑上操作就按本机系统完成并验证，只能聊天就给我对应的下载链接和步骤。等我提供宠物照片或描述，再带我做自己的形象。
```

AI 打不开 GitHub 时，把下方适合你的步骤复制给它。做造型时可直接用预览页里的「复制提示词」。

| 想做什么 | 第一步 |
| --- | --- |
| Windows 或 Mac 先看看 | [下载源码 ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip)，完整解压，在支持 WebGL 2 的浏览器里打开本地 `index.html`。点左上角名字，换成柯基 Stanley，试试「转个圈」。 |
| Windows 桌面悬浮 | 选下方的 [Windows 免安装包](#windows)，全部解压，打开文件夹顶层的 `Deskling.exe`。保留整个文件夹，无需安装 Node.js。 |
| Mac 桌面悬浮 | 按芯片选一个 [Mac 免安装包](#macos)，解压后双击 `Deskling.app`。无需安装 Node.js。测试版未经 Apple 公证，首次打开可能被拦截。 |

首次打开桌面版，小奶豆会出现在主屏幕右下角。右键选「切换形象」，试试大侦探皮卡丘或懒羊羊。网页版点左上角的名字，同样有七个内置形象。无需导入文件。结束时右键选「退出 Deskling」。系统拦截启动时保留安全设置，先用浏览器预览，把报错原文发给 AI。

**大侦探皮卡丘专属「十万伏特」（含闪光）**。特效仅手动播放。屏幕裂纹是临时叠加的画面，约 4.6 秒后消失。系统开启减少动态效果时会简化播放。

- 在桌面上右键点皮卡丘，选「十万伏特 · 击碎屏幕（含闪光）」。移开鼠标约 100 点可中断，桌宠有焦点时也可以按 **Esc**。
- 在浏览器里点「十万伏特」，再次点击页面或按 **Esc** 可中断。

**换成你的宠物**。把[多图提示词](photos.zh-CN.md#整段提示词)和同一只宠物的 3–6 张照片发给你选择的 AI，尽量包括正脸、侧身和背影。先裁去私人信息，照片无需放进仓库。也可以只给文字描述。让 AI 只返回 JSON。

1. 用浏览器打开源码里的 `index.html` 进入造型工坊。免安装包也自带工坊。Windows 打开 `resources/app/index.html`。Mac 在访达中右键点 `Deskling.app`，选「显示包内容」，打开 `Contents/Resources/app/index.html`。不要改动包内文件。
2. 点「导入 JSON」粘贴结果，看完正面、两侧、背面和睡姿后，导出 `my-pet.json`。如果看不到导出按钮，先切回自己的宠物。小奶豆、皮卡丘和懒羊羊由代码建模，选中它们时会隐藏这个按钮。
3. 在桌面版右键选「导入 JSON…」打开文件。已有 JSON 文件也可以直接导入桌面版。两边各有一个自定义位置，导入前保留旧文件。

特殊造型可让编程 AI 按 [AGENTS.md](../AGENTS.md) 只改源码副本里的 `pet.js`。如果想在桌面运行修改后的源码，安装带 npm 的 [Node.js LTS](https://nodejs.org/zh-cn/download) 22.12 或更高版本，在含 `package.json` 的目录打开终端。首次联网依次执行 `npm ci` 和 `npm start`，以后只需 `npm start`。

## English

Paste this into your assistant. You can try the default pet without photos.

```text
https://github.com/WangYeQianger/Deskling
Read AGENTS.md and docs/start.md. Help me try Deskling with Milk Bean and switch pets. If you can operate my computer with my permission, use my platform and verify the result. If you can only chat, give me the download link and steps. Help me customize a pet once I send photos or a description.
```

If your assistant cannot open GitHub, paste the relevant steps below. Use **Copy prompt** in the preview when you're ready to customize.

| Goal | First steps |
| --- | --- |
| Preview on Windows or Mac | [Download the source ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip), extract everything and open the local `index.html` in a WebGL 2 browser. Click the name at the top left, pick Stanley the corgi and try **Spin**. |
| Floating pet on Windows | Choose a [Windows portable ZIP](#windows) below. Extract all files and double-click `Deskling.exe` at the top of the extracted folder. Keep the folder intact. No Node.js installation needed. |
| Floating pet on macOS | Choose the [Mac ZIP](#macos) for your chip, unzip it and double-click `Deskling.app`. No Node.js installation needed. macOS may block this preview on first launch because it lacks Apple notarization. |

On first launch, look for Milk Bean at the bottom right of your main screen. Right-click and choose **Switch pet** to try Detective Pikachu or Lazy Goat. In the browser, click the name at the top left to see the same seven pets. No import is needed. Use **Quit Deskling** to exit the desktop app. If the OS blocks startup, keep protections enabled, try the browser preview and give your assistant the exact error.

**Detective Pikachu’s Thunderbolt contains flashes.** It plays only on request. The cracked-screen overlay clears after about 4.6 seconds. Reduce Motion simplifies the effect.

- On desktop, right-click Pikachu and choose **Thunderbolt · Crack screen (flashes)**. Move the pointer about 100 points to stop it, or press **Esc** while the pet has focus.
- In the browser, click **Thunderbolt**. Click the page or press **Esc** to stop.

**Make your own pet.** Send the [photo prompt](photos.md#copyable-prompt) to your chosen AI with 3–6 photos of the same pet, ideally including the front, side and back. Crop out private details and keep photos out of the repository. A written description works too. Ask for JSON only.

1. Open the source folder's `index.html` in a browser to use the studio. Both portable editions include it too. On Windows, open `resources/app/index.html`. On Mac, right-click `Deskling.app` in Finder, choose **Show Package Contents** and open `Contents/Resources/app/index.html`. Leave the files inside the bundle unchanged.
2. Paste the reply into **Import JSON**. Check the front, both sides, back and nap. Export `my-pet.json`. If you cannot see the export button, switch back to your custom pet. The studio hides it for the three code models, Milk Bean, Detective Pikachu and Lazy Goat.
3. Right-click your desktop pet and choose **Import JSON…** to open the file. If you already have a JSON file, you can import it directly. Browser and desktop each remember one custom pet. Keep a copy before replacing it.

For unusual shapes, ask a coding assistant to follow [AGENTS.md](../AGENTS.md) and edit only `pet.js` in a copy of the source. To run the edited source on your desktop, install [Node.js LTS](https://nodejs.org/en/download) 22.12+ with npm. Open a terminal in the folder containing `package.json`. Run `npm ci` and then `npm start` while online. For later launches, use `npm start` alone.

## macOS

**macOS 13+** · [v0.1.3-beta.1 · 测试版 / Preview](https://github.com/WangYeQianger/Deskling/releases/tag/v0.1.3-beta.1)

在[苹果菜单 → 关于本机](https://support.apple.com/zh-cn/116943)查看「芯片」或「处理器」，只下载对应的一个 ZIP。
Check **Chip** or **Processor** in [Apple menu → About This Mac](https://support.apple.com/en-us/116943) and choose one ZIP.

| 芯片 / Processor | 下载 / Download |
| --- | --- |
| Apple 芯片 / Apple silicon | [Deskling-0.1.3-beta.1-macos-arm64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-arm64.zip) |
| Intel | [Deskling-0.1.3-beta.1-macos-x64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-x64.zip) |

解压后双击 `Deskling.app`。测试版只有本地临时签名，未经 Developer ID 签名和 Apple 公证。若系统拦截，请保留安全设置，先用[浏览器预览](#中文)，参阅 [Apple 安全说明](https://support.apple.com/zh-cn/102445)。

Unzip and double-click `Deskling.app`. This preview has an ad hoc signature only, without Developer ID signing or Apple notarization. If macOS blocks it, keep protections enabled, try the [browser preview](#english) and see [Apple's guidance](https://support.apple.com/en-us/102445).

可在 ZIP 所在目录打开终端，运行下方命令，对照 [SHA256SUMS-macos.txt](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/SHA256SUMS-macos.txt) 中同名文件的值。若不一致，请停止运行。
To verify the ZIP, run this in Terminal in the download folder. Compare the result with the checksum for the same filename above. Stop if they differ.

```sh
shasum -a 256 Deskling-0.1.3-beta.1-macos-*.zip
```

## Windows

[v0.1.3-beta.1 · 测试版 / Preview](https://github.com/WangYeQianger/Deskling/releases/tag/v0.1.3-beta.1)

在「设置 → 系统 → 关于」查看「系统类型」。只下载匹配的一个 ZIP。
Check [Settings → System → About → System type](https://support.microsoft.com/en-us/windows/experience/compatibility/32-bit-and-64-bit-windows-frequently-asked-questions) and choose one ZIP.

| 处理器 / Processor | 下载 / Download |
| --- | --- |
| Intel / AMD x64 | [Deskling-0.1.3-beta.1-windows-x64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-x64.zip) |
| ARM64 | [Deskling-0.1.3-beta.1-windows-arm64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-arm64.zip) |

可在下载目录用 PowerShell 核对 ZIP 的 SHA-256。对照 [SHA256SUMS.txt](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/SHA256SUMS.txt) 中同名文件的值，若不一致请停止运行。
To verify the ZIP, run [Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) in PowerShell in the download folder. Compare the hash for your filename with the checksum list above. Stop if they differ.

```powershell
Get-FileHash -Algorithm SHA256 .\Deskling-0.1.3-beta.1-windows-*.zip | Format-List Path, Hash
```
