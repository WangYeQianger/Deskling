# Deskling · 从链接到桌宠 / From a link to a pet

[中文](#中文) · [English](#english) · [Windows ZIP](#windows) · [AI instructions](../AGENTS.md)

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
| Mac 桌面悬浮 | 解压上面的源码 ZIP。安装带 npm 的 [Node.js LTS](https://nodejs.org/zh-cn/download) 22.12 或更高版本，在含 `package.json` 的目录打开终端。首次依次执行 `npm ci` 和 `npm start`，保持联网。以后只需 `npm start`。 |

小奶豆应出现在主屏幕右下角。右键选「切换形象」验证互动。结束时右键选「退出 Deskling」。系统拦截启动时保留安全设置，先用浏览器预览，把报错原文发给 AI。

**换成你的宠物**。把[多图提示词](photos.zh-CN.md#整段提示词)和同一只宠物的 3–6 张照片发给你选择的 AI，尽量包括正脸、侧身和背影。先裁去私人信息，照片无需放进仓库。也可以只给文字描述。让 AI 只返回 JSON。

1. 用浏览器打开源码里的 `index.html`。**Windows 免安装包自带造型工坊**，打开解压目录里的 `resources/app/index.html` 即可，无需另下源码。
2. 点「导入 JSON」粘贴结果，看完正面、两侧、背面和睡姿后，导出 `my-pet.json`。
3. 在桌面版右键选「导入 JSON…」打开文件。已有 JSON 文件也可以直接导入桌面版。两边各有一个自定义位置，导入前保留旧文件。

特殊造型可让编程 AI 按 [AGENTS.md](../AGENTS.md) 只改源码副本里的 `pet.js`。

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
| Floating pet on macOS | Extract the source ZIP above. Install [Node.js LTS](https://nodejs.org/en/download) 22.12+ with npm. Open Terminal in the folder containing `package.json`. Run `npm ci` and then `npm start` while online. For later launches, use `npm start` alone. |

Look for Milk Bean at the bottom right of the primary screen. Right-click and try **Switch pet**. Use **Quit Deskling** to exit. If the OS blocks startup, keep protections enabled, try the browser preview and give your assistant the exact error.

**Make your own pet.** Send the [photo prompt](photos.md#copyable-prompt) to your chosen AI with 3–6 photos of the same pet, ideally including the front, side and back. Crop out private details and keep photos out of the repository. A written description works too. Ask for JSON only.

1. Open the source folder's `index.html` in a browser. **The Windows portable ZIP includes the studio** at `resources/app/index.html` in the extracted folder. No extra download needed.
2. Paste the reply into **Import JSON**. Check the front, both sides, back and nap. Export `my-pet.json`.
3. Right-click your desktop pet and choose **Import JSON…** to open the file. If you already have a JSON file, you can import it directly. Browser and desktop each remember one custom pet. Keep a copy before replacing it.

For unusual shapes, ask a coding assistant to follow [AGENTS.md](../AGENTS.md) and edit only `pet.js` in a copy of the source.

## Windows

[v0.1.1-beta.1 · 测试版 / Preview](https://github.com/WangYeQianger/Deskling/releases/tag/v0.1.1-beta.1)

在「设置 → 系统 → 关于」查看「系统类型」。只下载匹配的一个 ZIP。
Check [Settings → System → About → System type](https://support.microsoft.com/en-us/windows/experience/compatibility/32-bit-and-64-bit-windows-frequently-asked-questions) and choose one ZIP.

| 处理器 / Processor | 下载 / Download |
| --- | --- |
| Intel / AMD x64 | [Deskling-0.1.1-beta.1-windows-x64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.1-beta.1/Deskling-0.1.1-beta.1-windows-x64.zip) |
| ARM64 | [Deskling-0.1.1-beta.1-windows-arm64.zip](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.1-beta.1/Deskling-0.1.1-beta.1-windows-arm64.zip) |

可在下载目录用 PowerShell 核对 ZIP 的 SHA-256。对照 [SHA256SUMS.txt](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.1-beta.1/SHA256SUMS.txt) 中同名文件的值，若不一致请停止运行。
To verify the ZIP, run [Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) in PowerShell in the download folder. Compare the hash for your filename with the checksum list above. Stop if they differ.

```powershell
Get-FileHash -Algorithm SHA256 .\Deskling-0.1.1-beta.1-windows-*.zip | Format-List Path, Hash
```
