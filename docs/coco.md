# Coco · Four views into one profile

[English guide](photos.md) · [中文指南](photos.zh-CN.md)

Can a new assistant place a one-sided eye patch correctly? We gave a vision assistant only the four views below, the name Coco and the Chinese prompt from the studio. It could not see the model code or reference profile. The images are **synthetic renders of an original rabbit**, so this is a repeatable check of the prompt and importer. Results with real photos and other assistants will vary.

我们用原创兔子模型渲染了四张参考图，只把图片、名字 Coco 和工坊里的中文提示词交给另一位没看过源码的看图 AI。这次测试检验了多角度还原和左右判断。真实宠物照片可能有透视、遮挡和光线差异，其他 AI 的结果也会不同。

| Front · 正面 | Facing right · 朝右 | Facing left · 朝左 | Back · 背面 |
| --- | --- | --- | --- |
| ![Front](media/coco-front.png) | ![Right-facing](media/coco-side.png) | ![Left-facing](media/coco-other.png) | ![Back](media/coco-back.png) |

## Try the returned profile · 试试 AI 的原始结果

Paste this into **Import JSON**. 复制以下内容到「导入 JSON」，点「使用这个形象」。

```json
{
  "name": "Coco",
  "ears": "long",
  "tail": "puff",
  "build": "round",
  "fur": "#D7956E",
  "chest": "#FFE5D2",
  "eyes": "#252231",
  "nose": "#793D40",
  "muzzle": "short",
  "marks": [
    {
      "spot": "rightEar",
      "color": "#6B4035"
    },
    {
      "spot": "rightEye",
      "color": "#6B4035"
    },
    {
      "spot": "back",
      "color": "#A56543"
    },
    {
      "spot": "tailTip",
      "color": "#FFF0E2"
    },
    {
      "spot": "leftPaw",
      "color": "#FFF0E2"
    }
  ]
}
```

| Imported front · 导入后的正面 | Imported back · 导入后的背面 |
| --- | --- |
| ![Imported Coco](media/coco-result.png) | ![Imported back](media/coco-rear.png) |

The assistant matched the long ears, puff tail and all five marking positions. The first pass made the fur warmer and eyes darker. Camera-facing right in the first image means Coco’s own left. The dark ear appears on the opposite side in the rear view because the model turns.

耳形、球尾和五处标记的位置都还原了。正脸画面右侧的深色耳朵属于兔子自身左侧，从背面看会出现在画面左侧。初版毛色偏暖、眼色偏深。已知原始色值时，可以这样要求返修。

> Keep all shapes and markings unchanged. Set fur to #C99876 and eyes to #6E4534. Return the full JSON.
>
> 保留所有形状和花纹，只把 fur 调成 #C99876，把 eyes 调成 #6E4534，返回完整 JSON。

For real photos, point to a neutral daylight view and a specific region of fur if you don’t know a color code. 真实照片没有色值时，可以指定自然光下某张图的某块毛色作为基准。
