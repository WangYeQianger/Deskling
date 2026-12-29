# Deskling

[English](README.md) · [多图指南与提示词](docs/photos.zh-CN.md) · [实拍建模案例](docs/cases.md) · [编程 AI 建模说明](AGENTS.md)

**把几张宠物照片交给自己的 AI，做一只住在桌面上的 3D 小伙伴。** 单边眼圈、白爪子、打卷的尾巴，先选出缩到桌面大小也能一眼认出的特征。

![三花猫 Helmet、柯基 Stanley 和垂耳兔 Ink 依次转身、趴下睡觉](docs/media/photo-pets.gif)

**三花猫 Helmet · 柯基 Stanley · 垂耳兔 Ink**　[对照九张实拍和三个模型](docs/cases.md)，或直接查看 [JSON 配置](examples)。这三只都用了提示词里的造型选项，你的 AI 也可以用同一套选项做自己的版本。

## 先玩一下

1. 在 GitHub 上点 **Code → Download ZIP**。完整解压，用支持 WebGL 2 的浏览器打开本地的 **`index.html`**。网页预览无需安装依赖或填写 API 密钥。
2. 默认是小奶豆，点左上角的名字可以切换到 Helmet、Stanley、Ink 或 Miso。试试扫过额头、按住拖动、转圈、睡觉。点「桌面尺寸」可以看 200 × 200 下的效果。
3. 想看看垂耳狗就点「先试试垂耳小狗 Toast」，也可以从 [examples](examples) 导入示例。选「互动」时，眼睛会跟着鼠标看。选固定视角时，脸会保持朝向，方便比对照片。

## 换成自己的宠物

| 你的 AI 能做什么 | 怎么开始 |
| --- | --- |
| 能看图、能聊天 | 推荐选同一只宠物的 **3–6 张照片**，尽量覆盖正面、全身侧面、背面。在预览页点「复制提示词」，连同照片发给自己的 AI。[选图方法和完整提示词](docs/photos.zh-CN.md#整段提示词) |
| 只能读文字，或手头只有一张照片 | 用[外貌描述表](docs/photos.zh-CN.md)补齐没拍到的角度，也可以分次发图。 |
| 能改项目文件 | 遇到单边折耳、特殊花纹或不同体型，可以复制项目，请 AI 先读 [AGENTS.md](AGENTS.md)，只修改 [pet.js](pet.js)。 |

把 AI 返回的内容粘到「导入 JSON」，点「使用这个形象」。对照正面、两个侧面、背面和睡姿。哪里不像，就把上一版 JSON 和具体差异发回同一个对话，每轮只改一两处。[看看 Coco 的四视图测试](docs/coco.md)。

点「导出 JSON」下载 `my-pet.json`。自定义形象只有一个位置，换下一只前请先导出。切换到小奶豆后，如果要导出之前的宠物，先从左上角切回它。浏览器允许本地存储时会记住上一次选择。

![Deskling 本地造型工坊与三花猫 Miso](docs/media/studio-zh.png)

## 放到桌面上

桌面入口用 Electron，面向 macOS 和 Windows。先安装带 npm 的 Node.js 22.12 或更高版本，打开解压后能看到 `package.json` 的目录，在该目录的终端执行以下命令。首次安装和启动需要联网下载依赖与运行时。

```sh
npm ci
npm start
```

右键点桌宠，选「导入 JSON…」，选择刚才导出的 `my-pet.json`。网页与桌面各自保存选择。右键还可以切换形象、转圈、睡觉、重新加载或退出。桌宠有焦点时，按 Esc 也能退出。

Mac 已在 Apple 芯片设备上用隐藏的 Electron 窗口做过集成测试。可用 `npm test` 在本地跑逻辑测试。Windows 的显示、菜单和拖动还需要按[实机检查清单](CONTRIBUTING.md#desktop-checklist)验证。

## 使用前了解

- JSON 模板提供有限的体型、耳形、尾巴和花纹位置，适合做 Q 版桌宠。成品相似度取决于照片和 AI。需要细致还原时，可以改用编程方式。
- Deskling 本地运行，不接收照片，不连接 AI 服务。发给 AI 的照片由你选择的服务处理，请先裁掉地址、脸和铭牌上的联系方式。
- 导入的 JSON 只包含数据，最大 16 KiB。格式报错时把原文和报错发给 AI 修正。`pet.js` 会运行代码，请只使用经过检查、可信的内容。

[更多桌宠动图](docs/media/deskling.gif) · [参与开发](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
