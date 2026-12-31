# Deskling

[English](README.md) · [Windows 免安装版](#windows) · [Mac 免安装版](#macos) · [交给 AI](docs/start.md#中文) · [多图提示词](docs/photos.zh-CN.md) · [实拍案例](docs/cases.md)

**把几张宠物照片交给自己的 AI，做一只住在桌面上的 3D 小伙伴。** 单边眼圈、白爪子、打卷的尾巴，先选出缩到桌面大小也能一眼认出的特征。

把这个仓库的链接发给 AI，就可以从小奶豆开始。想让它带你操作，复制下面这句话。

> https://github.com/WangYeQianger/Deskling 请先读 AGENTS.md 和 docs/start.md，按我的电脑系统带我打开桌宠，试试切换形象。等我发照片或描述后，再帮我做自己的宠物。

![草地上，左边的大侦探皮卡丘招手，中间的小奶豆跳起来，右边的懒羊羊捧起脸](docs/media/showcase.webp)

默认桌宠是**小奶豆**。想换成**大侦探皮卡丘**或**懒羊羊**，在桌面上右键点小奶豆，选「切换形象」，在浏览器里点左上角的名字。网页版和 Mac、Windows 免安装版都有七个内置形象。

**「十万伏特」含闪光**，仅在选中大侦探皮卡丘后可用，需要手动播放。闪电击中画面时，裂纹从落点向四周扩散。裂纹是临时叠加的画面，约 4.6 秒后消失，皮卡丘回到原位。系统开启减少动态效果时会播放简化版。

- **桌面版**右键点皮卡丘，选「十万伏特 · 击碎屏幕（含闪光）」。想提前结束，移开鼠标约 100 点，或在桌宠有焦点时按 **Esc**。
- **网页版**点「十万伏特」。再次点击页面或按 **Esc** 可结束。

<details>
<summary>展开看「十万伏特」击碎屏幕（含闪光）</summary>

![皮卡丘从两颊蓄电，闪电击中画面右侧，裂纹扩散后逐渐消失](docs/media/thunderbolt.webp)

</details>

## 先玩一下

1. 想让桌宠住在桌面上，可以直接下载 [Mac](#macos) 或 [Windows](#windows) 免安装包。想先在浏览器里体验，就[下载源码 ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip) 并完整解压，用支持 WebGL 2 的浏览器打开 **`index.html`**。无需安装依赖或填写 API 密钥。
2. 名单里还有 Miso、三花猫 Helmet、柯基 Stanley 和垂耳兔 Ink。试试扫过额头、按住拖动、转圈、睡觉。点「桌面尺寸」可以看 200 × 200 下的效果。
3. 想看看垂耳狗就点「先试试垂耳小狗 Toast」，也可以从 [examples](examples) 导入示例。选「互动」时，眼睛会跟着鼠标看。选固定视角时，脸会保持朝向，方便比对照片。

![三花猫 Helmet、柯基 Stanley 和垂耳兔 Ink 依次转身、趴下睡觉](docs/media/photo-pets.gif)

**三花猫 Helmet · 柯基 Stanley · 垂耳兔 Ink** 都能直接切换。[对照九张实拍和三个模型](docs/cases.md)，或查看可修改的 [JSON 配置](examples)。

## 换成自己的宠物

| 你的 AI 能做什么 | 怎么开始 |
| --- | --- |
| 能看图、能聊天 | 推荐选同一只宠物的 **3–6 张照片**，尽量覆盖正面、全身侧面、背面。在预览页点「复制提示词」，连同照片发给自己的 AI。[选图方法和完整提示词](docs/photos.zh-CN.md#整段提示词) |
| 只能读文字，或手头只有一张照片 | 用[外貌描述表](docs/photos.zh-CN.md)补齐没拍到的角度，也可以分次发图。 |
| 能改项目文件 | 遇到单边折耳、特殊花纹或不同体型，可以复制项目，请 AI 先读 [AGENTS.md](AGENTS.md)，只修改 [pet.js](pet.js)。 |

把 AI 返回的内容粘到「导入 JSON」，点「使用这个形象」。对照正面、两个侧面、背面和睡姿。哪里不像，就把上一版 JSON 和具体差异发回同一个对话，每轮只改一两处。[看看 Coco 的四视图测试](docs/coco.md)。

选中自己的宠物，点「导出 JSON」下载 `my-pet.json`。自定义形象只有一个位置，换下一只前请先导出。浏览器允许本地存储时会记住上一次选择。小奶豆、大侦探皮卡丘和懒羊羊由 JavaScript 代码建模，选中这三个形象时会隐藏「导出 JSON」。

![Deskling 本地造型工坊与三花猫 Miso](docs/media/studio-zh.png)

## 放到桌面上

### Windows

1. 下载 [Intel / AMD x64 免安装包](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-x64.zip) 或 [ARM64 免安装包](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-windows-arm64.zip)。在「设置 → 系统 → 关于」查看系统类型。[版本说明与校验值](docs/start.md#windows)
2. 右键 ZIP，选「全部解压」，进入 `Deskling` 文件夹，双击 **`Deskling.exe`**。请保留整个文件夹，无需安装 Node.js。
3. 小奶豆会出现在主屏幕右下角。右键可切换形象。想用自己的照片做造型，用浏览器打开包内 **`resources/app/index.html`** 即可。

这是待实机验证的测试版，未使用 Deskling 发布者证书签名。若 Windows 阻止启动，请保留安全设置，先用浏览器体验。偏好和自定义形象保存在 `%APPDATA%\Deskling-Community`。

### macOS

1. 需要 **macOS 13 或更高版本**。在左上角苹果菜单的「关于本机」里查看芯片，下载 [Apple 芯片版（M 系列）](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-arm64.zip) 或 [Intel 版](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/Deskling-0.1.3-beta.1-macos-x64.zip)。[校验值](https://github.com/WangYeQianger/Deskling/releases/download/v0.1.3-beta.1/SHA256SUMS-macos.txt)
2. 解压后双击 **`Deskling.app`**，无需安装 Node.js。小奶豆会出现在主屏幕右下角。右键点它，选「切换形象」。
3. 想用造型工坊，在访达里右键点 App，选「显示包内容」，用浏览器打开 `Contents/Resources/app/index.html`。请保持包内文件不变。

测试版只有本地临时签名，未经 Developer ID 签名和 Apple 公证。首次打开可能被系统拦截。请保留安全设置，参阅 [Apple 说明](https://support.apple.com/zh-cn/102445)，也可以用上方的浏览器体验方式。

### 从源码运行（可选）

需要改代码时，[下载源码 ZIP](https://github.com/WangYeQianger/Deskling/archive/refs/heads/main.zip) 并完整解压，安装带 npm 的 [Node.js LTS](https://nodejs.org/zh-cn/download) 22.12 或更高版本。在含有 `package.json` 的目录打开终端，逐行运行以下命令。

```sh
npm ci
npm start
```

第一次安装和启动需要联网。首次运行 `npm start` 时，Electron 会下载运行时。请保留终端窗口，等待桌宠出现在主屏幕右下角。以后在同一目录运行 `npm start` 即可。

### 两个平台通用操作

右键点桌宠，选「导入 JSON…」，选择刚才导出的 `my-pet.json`。网页与桌面各自保存选择。**桌面版再导入时会替换上一个自定义形象，请保留原始 JSON 文件。** 右键还可以切换形象、转圈、睡觉、重新加载或退出。桌宠有焦点时，按 Esc 也能退出。

两个 Mac 包均已在 Apple 芯片 Mac 上解压并验证启动、切换形象、睡眠、转圈和退出，其中 Intel 版通过 Rosetta 运行。Intel Mac 和 Windows 仍需[实机验证](CONTRIBUTING.md#desktop-checklist)。源码的逻辑测试可用 `npm test` 运行。

## 使用前了解

- JSON 模板提供有限的体型、耳形、尾巴和花纹位置，适合做 Q 版桌宠。成品相似度取决于照片和 AI。需要细致还原时，可以改用编程方式。
- Deskling 本地运行，不接收照片，不连接 AI 服务。发给 AI 的照片由你选择的服务处理，请先裁掉地址、脸和铭牌上的联系方式。
- 导入的 JSON 只包含数据，最大 16 KiB。格式报错时把原文和报错发给 AI 修正。`pet.js` 会运行代码，请只使用经过检查、可信的内容。
- Deskling 是独立项目，与大侦探皮卡丘、懒羊羊的权利人无官方关联。MIT 许可仅适用于代码，不授予第三方角色形象或商标的使用权。

[更多桌宠动图](docs/media/deskling.gif) · [参与开发](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
