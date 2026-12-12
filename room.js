// Draw on a small integer grid. CSS scales the pixels up to the room width.
const ctx = document.querySelector('canvas').getContext('2d')
const ink = '#332744',
  light = '#fff8d6'
function box(x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(x, y, w, h)
}
function frame(x, y, w, h, c) {
  box(x, y, w, h, ink)
  box(x + 1, y + 1, w - 2, h - 2, c)
}
function sprite(x, y, rows, palette) {
  rows.forEach((line, j) =>
    [...line].forEach((key, i) => {
      if (key !== '.') box(x + i, y + j, 1, 1, palette[key])
    }),
  )
}
function plant(x, y) {
  sprite(
    x,
    y,
    [
      '..###.....',
      '..#gg#..##',
      '...#lg##g#',
      '##..#g#lg#',
      '#g##.#lg#.',
      '#llg##g#..',
      '.#ggg##.##',
      '..##g##gg#',
      '....##gl#.',
      '...#g###..',
      '....##....',
      '..#######.',
      '..#wwwwm#.',
      '..##ooo##.',
      '...#wom#..',
      '...#wom#..',
      '...#####..',
    ],
    { '#': ink, g: '#249775', l: '#83d679', o: '#e78759', w: light, m: '#b46661' },
  )
}
function windowView(x) {
  frame(x, 7, 64, 43, '#816789')
  box(x + 3, 10, 58, 37, '#70cbff')
  box(x + 3, 24, 58, 22, '#a2e5ff')
  for (const [dx, y] of [
    [7, 19],
    [34, 15],
  ]) {
    box(x + dx, y, 19, 3, light)
    box(x + dx + 4, y - 3, 9, 3, light)
  }
  for (let i = 0; i < 14; i++) {
    const top = 28 + ((x + i * 7) % 11)
    box(x + 4 * i + 3, top, 6, 46 - top, '#8d9bd6')
    for (let j = top + 2; j < 44; j += 4) box(x + 4 * i + 4, j, 2, 2, '#bcccf3')
  }
  for (const dx of [21, 41]) {
    box(x + dx, 9, 2, 38, '#625378')
    box(x + dx, 9, 1, 38, light)
  }
  box(x + 2, 28, 60, 2, '#625378')
  box(x + 2, 28, 60, 1, light)
  frame(x - 2, 46, 68, 5, '#ffc686')
}
function shelves(x) {
  frame(x, 13, 38, 46, '#99516a')
  for (let j = 0; j < 3; j++) {
    const y = 26 + j * 14
    for (let i = 0; i < 8; i++) {
      const h = 6 + ((i + j * 3) % 5)
      frame(
        x + 3 + 4 * i,
        y - h,
        4,
        h,
        ['#fc806e', '#96d6ac', '#ffca67', '#b7a4ff', '#91c6fd'][(i + j) % 5],
      )
      box(x + 4 + 4 * i, y - 4, 2, 1, light)
    }
    frame(x + 1, y, 36, 4, '#ffbd7b')
  }
}
function studio() {
  box(0, 0, 320, 192, '#e6ad76')
  for (let y = 58; y < 192; y += 10) {
    box(0, y, 320, 1, '#be7a68')
    box(0, y + 1, 320, 1, '#ffcf8d')
    for (let x = (y * 7) % 61; x < 320; x += 61) {
      box(x, y, 1, 10, '#bd7b68')
      box(x + 3, y + 4, 15, 1, '#d6946a')
      box(x + 28, y + 7, 6, 1, '#f6bf80')
    }
  }
  box(0, 0, 320, 56, '#ffdeb0')
  for (let x = 0; x < 320; x += 8) box(x, 0, 1, 53, '#f7cb9d')
  frame(-1, 53, 322, 5, '#a9595c')
  windowView(55)
  windowView(201)
  shelves(5)
  shelves(277)
  frame(137, 12, 46, 30, '#f2ae73')
  box(140, 15, 40, 24, '#44577e')
  for (let i = 0; i < 3; i++) {
    box(144 + i * 9, 19, 5, 6, ['#ef816a', '#78c8bf', '#ffd777'][i])
    box(146 + i * 9, 30, 9, 1, light)
  }
  box(166, 28, 9, 6, '#efd38e')
  plant(27, 3)
  plant(268, 46)
  plant(130, 45)
  plant(47, 46)
  // Central runner
  frame(119, 75, 82, 102, '#ffdcb1')
  frame(121, 77, 78, 98, '#d66168')
  for (let y = 81; y < 174; y += 6) for (let x = 125; x < 199; x += 6) box(x, y, 2, 2, '#f68e72')
  frame(128, 84, 64, 84, '#e5786b')
  for (let i = 0; i < 5; i++)
    frame(147 + 3 * i, 113 + 3 * i, 26 - 6 * i, 26 - 6 * i, i % 2 ? '#fff0ad' : '#ea9872')
  for (const x of [7, 291]) {
    frame(x, 98, 22, 40, '#f89a68')
    for (const y of [100, 113, 126]) {
      frame(x + 2, y, 18, 10, '#ffc572')
      box(x + 9, y + 3, 4, 2, ink)
    }
    plant(x + 6, 84)
    plant(x + 6, 165)
  }
  // Sleeping cat
  sprite(
    153,
    151,
    [
      '..#.....#.....',
      '..##...##.....',
      '..#######.###.',
      '..#owwwo##owo#',
      '..#wwwww#owoo#',
      '..#-w.w-#wwww#',
      '...##########.',
    ],
    { '#': ink, o: '#f5ad5e', w: light, '-': ink },
  )
}
function desk(x, y, agent, blink) {
  box(x - 31, y + 13, 63, 9, '#b67163')
  for (const dx of [-29, 24]) frame(x + dx, y + 8, 6, 12, '#a35559')
  frame(x - 32, y - 5, 64, 19, '#b56b61')
  frame(x - 32, y - 6, 64, 16, '#ffd497')
  frame(x - 20, y - 18, 19, 17, '#70628e')
  sprite(
    x - 18,
    y - 26,
    [
      '....#######....',
      '..##aaaaaaa##..',
      '. #aaaaaaaaaaa#.',
      '.#aaawwwwwaaa#.',
      '#aawwwwwwwwwaa#',
      '#awwwwwwwwwwwa#',
      '#aww#wwwww#wwa#',
      '#aww#wwwww#wwa#',
      '#awwwwwwwwwwwa#',
      '. #www###wwww#..',
      '..##wwwwwww##..',
      '...#########...',
      '..#aaaaaaaaa#..',
      '.#aaa#aaa#aaa#.',
      '#awww#aaa#wwwa#',
      '###############',
    ].map((s) => s.replace(' ', '')),
    { '#': ink, a: agent.color, w: '#ffdfbc' },
  )
  if (blink) box(x - 15, y - 20, 9, 1, '#ffdfbc')
  frame(x - 18, y - 4, 16, 6, '#d9d9ec')
  for (let i = 0; i < 6; i++) box(x - 16 + i * 2, y - 2, 1, 2, ink)
  frame(x + 7, y - 3, 11, 5, '#9384a0')
  frame(x + 11, y - 10, 4, 9, '#857997')
  frame(x + 1, y - 17, 23, 15, '#e8ddea')
  box(x + 3, y - 15, 19, 11, '#444469')
  box(x + 5, y - 13, 10, 1, agent.color)
  box(x + 5, y - 11, 6, 1, light)
  box(x + 5, y - 9, 12, 1, agent.color)
  box(x + 5, y - 7, Math.round(agent.progress * 0.14), 1, '#74e9b6')
  frame(x - 28, y - 5, 6, 7, agent.color)
  box(x - 27, y - 4, 4, 1, ink)
}
