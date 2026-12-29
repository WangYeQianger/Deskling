# From photos to desktop pets · 真实照片建模案例

[Photo guide](photos.md) · [多图建模指南](photos.zh-CN.md)

Each row shows one Deskling profile from the **front, side and back**, then **asleep**. Open `index.html` locally and select a name at the top left. On the desktop, right-click and choose **Switch pet**. Your custom profile stays in its own slot. Try **Desktop size** to see which details still stand out.

每排从左到右是同一只桌宠的**正面、侧面、背面和睡姿**。在本地打开 `index.html`，从左上角的名字切换。桌面版右键选「切换形象」即可，试用案例会保留你的自定义形象。切到「桌面尺寸」，看看缩小后还能认出哪些特征。

## Helmet · Calico cat · 三花猫

![Helmet with mismatched ears in four Deskling views · 三花猫 Helmet 的四个视图](media/calico.png)

[calico.json](../examples/calico.json) · Photos by Bonesmoody · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

[01 · Rear angle / 斜后方](https://commons.wikimedia.org/wiki/File:Calico_Cat_named_Helmet_01.jpg) · [02 · Near front / 近正面](https://commons.wikimedia.org/wiki/File:Calico_Cat_named_Helmet_02.jpg) · [03 · From above and behind / 正后俯视](https://commons.wikimedia.org/wiki/File:Calico_Cat_named_Helmet_03.jpg)

Start with photo 02. The dark ear on the viewer’s left maps to `leftEar`, Helmet’s own right ear. The other ear is orange. Turn the model around and the dark ear should appear on the right. Photos 01 and 03 show a white ruff between the dark crown and the mottled back. We simplified the markings into a dark `back` patch and an orange `rump` patch. We added a long tail and dark tip as a styling choice. For a strictly photo-based version, choose `none` and remove `tailTip`.

先看 02。画面左边的深色耳朵对应 `leftEar`，也就是 Helmet 自己的右耳，另一只是橘色。转到背面，深色耳朵应该出现在画面右边。对照 01 和 03，能看到头顶深色毛和斑驳的背毛之间隔着一圈白毛。模型把背部花纹简化成深色背斑（`back`）和橘色臀斑（`rump`）。长尾和深色尾尖是这次设计时补的。想严格按照片来，可以把尾巴设为 `none` 并删除 `tailTip`。

## Stanley · Pembroke Welsh corgi · 彭布罗克威尔士柯基

![Stanley in four Deskling views · 柯基 Stanley 的四个视图](media/corgi.png)

[corgi.json](../examples/corgi.json) · Photos by Rachel Hinman · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)

[First day home · 正面近景](https://commons.wikimedia.org/wiki/File:Stanley_first_day_home.jpg) · [“I need a hug” · 俯拍全身](https://commons.wikimedia.org/wiki/File:1Stanley_and_his_%22i_need_a_hug%22_face.jpg) · [Red bed · 斜前方](https://commons.wikimedia.org/wiki/File:Stanley_and_his_red_bed.jpg)

Follow the narrow white stripe between Stanley’s eyes as it widens over the muzzle. The close-up crops the ear tips, so use the overhead shot for the large, outward-tilted ears and the red bed photo for the white chest and socks. We chose `"tail": "none"` because the photos leave the tail out of view. The Commons version of “I need a hug” has an automatic color adjustment by Frei sein.

Stanley 两眼之间有一道细白纹，顺着鼻梁往下逐渐变宽。近景没拍全耳尖，换到俯拍图就能看清两只大耳朵向外张开的角度。红床照用来确认白胸和白袜。三张都看不清尾巴，示例暂时用 `"tail": "none"` 省略它。第二张在维基共享资源上的版本由 Frei sein 做过自动调色。

## Ink · Lop rabbit · 垂耳兔

![Ink in four Deskling views · 垂耳兔 Ink 的四个视图](media/lop.png)

[lop.json](../examples/lop.json) · Photos by Sardaka · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

[01 · Facing left / 朝左侧面](https://commons.wikimedia.org/wiki/File:%281%29Lop_eared_rabbit-1.jpg) · [02 · Three-quarter view / 斜前方](https://commons.wikimedia.org/wiki/File:%281%29Lop_eared_rabbit-2.jpg) · [03 · Chin raised / 朝右仰头](https://commons.wikimedia.org/wiki/File:%281%29Lop_eared_rabbit-3.jpg)

We named this example Ink. The photographer captured all three views at the same spot in 46 seconds. In 01 the ears hang below the jaw (`"ears": "lop"`). In 02 and 03 the short muzzle and rounded back stand out. The blue sheen on the dark coat shifts with the light, so we left `marks` empty. With no straight-on photo, eye spacing is an estimate.

Ink 是我们给示例起的名字。摄影师在同一地点、46 秒内拍下这三张照片。看 01，耳尖垂过下巴，对应 `"ears": "lop"`。再看 02 和 03，口鼻短，背部呈圆弧。黑毛上的蓝光随角度变化，所以把 `marks` 留空，避免画成蓝斑。缺少正脸照，眼距是估算的。

---

The links above open the original photo pages on Wikimedia Commons. The photos stay on Commons and retain the terms shown above. Deskling’s [MIT license](../LICENSE) covers the code. The images on this page are local renders of the example profiles.

上面的实拍链接都指向维基共享资源的原图页面。照片按各自标注的许可使用，仓库只保留链接。Deskling 代码采用 [MIT 许可](../LICENSE)。本页展示的是示例配置在本地渲染的效果。
