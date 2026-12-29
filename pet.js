// DIY 时主要改这个文件。颜色使用 #RRGGBB，位置与半径按 [左右, 上下, 前后] 排列。
const pet = {
  name: '小奶豆',
  // 摸头区 [中心 X, 中心 Y, 水平半径, 垂直半径]，原点在画布中央，向上为正。
  head: [0, 30, 38, 21],
  sleepyHead: [0, 0, 40, 21],

  model({part, surface}, p) {
    const fur = '#ffcf67'
    const ink = '#401c19'
    const {sleep, breath, held, happy, blink, lookX, lookY, step, squash} = p

    // 身体和脸。缩短身体时同步降低中心，让它趴到地面上。
    const h = 54 - 18*sleep + 4*breath + 4*held - 6*squash
    const w = 53 + 8*sleep + 1.5*breath - 3*held + 4*squash
    const face = surface(fur, [0, h-58-5*held, 0], [w, h, 49], .21)

    for (const side of [-1, 1]) {
      // 小手和脚
      part(fur, [side*(w+1-41*sleep), -9-41*sleep, 12+30*sleep],
           [8, 18, 9], {rz:side*(.41+.48*held+.69*sleep+.61*happy)})
      part(fur, [side*(24+19*sleep), -56+4*held*step*side, 19-33*sleep],
           [14, 8, 15], {rx:.52*held})

      // 眼睛、腮红贴在身体表面，随身体形状变化。
      const x = side*17 + 2.8*lookX
      const y = h*(.51-.27*sleep) - 2.3*lookY
      if (blink > .78) {
        face(ink, x, y, [5.4, 1, 1.3], {rz:side*.10})
      } else {
        face('#091f24', x, y, [6, 7*(1-blink), 4], {gloss:1})
      }
      face(happy > .2 ? '#ff7173' : '#ff9883', side*27, y-9, [6+happy*2, 3.5, 1.1])
    }
    const mouthY = h*(.51-.27*sleep)-9
    if (held > .5 || sleep > .5) face(ink, 0, mouthY, [3, 2+2*held, 1.3])
    else for (const side of [-1,1]) face(ink, side*3.1, mouthY, [3.8, 1.3, 1.5], {rz:side*.29})
  }
}
