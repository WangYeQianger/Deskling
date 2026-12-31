'use strict'
const { app, BrowserWindow, Menu, dialog, screen } = require('electron')
const { mkdirSync } = require('node:fs')
const { open } = require('node:fs/promises')
const path = require('node:path')
const { TextDecoder } = require('node:util')

// Keep this edition's preferences and browser cache separate from other builds.
const data = path.join(app.getPath('appData'), 'Deskling-Community')
mkdirSync(data, { recursive: true })
app.setPath('userData', data)
app.setPath('sessionData', data)
app.setName('Deskling')
app.on('window-all-closed', () => app.quit())

// Only the native file picker supplies a path. The renderer receives text,
// never a path, a file handle or access to arbitrary files.
async function readProfile(file) {
  if (path.extname(file).toLowerCase() !== '.json') throw new Error('extension')
  const handle = await open(file, 'r')
  try {
    const stat = await handle.stat()
    if (!stat.isFile() || stat.size < 1 || stat.size > 16 * 1024) throw new Error('size')
    const bytes = Buffer.alloc(stat.size)
    for (let offset = 0; offset < bytes.length;) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset)
      if (!bytesRead) throw new Error('incomplete')
      offset += bytesRead
    }
    if ((await handle.stat()).size !== bytes.length) throw new Error('changed')
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } finally {
    await handle.close()
  }
}

app.whenReady().then(() => {
  const zh = app.getLocale().startsWith('zh')
  const size = 200
  const area = screen.getPrimaryDisplay().workArea
  const win = new BrowserWindow({
    title: app.getName(),
    width: size, height: size, show: false, resizable: false,
    x: area.x + area.width - size - 16, y: area.y + area.height - size - 16,
    frame: false, transparent: true, hasShadow: false, alwaysOnTop: true,
    acceptFirstMouse: true, autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, sandbox: true, nodeIntegration: false
    }
  })
  const page = win.webContents
  const loadStudio = () => win.loadFile(path.join(__dirname, 'index.html'))
  page.setWindowOpenHandler(() => ({ action: 'deny' }))
  page.on('will-navigate', event => event.preventDefault())
  page.session.setPermissionRequestHandler((_, __, respond) => respond(false))
  page.session.setPermissionCheckHandler(() => false)

  let importing = false, volt = null, sequence = 0
  const importLabel = zh ? '导入 JSON…' : 'Import JSON…'
  async function importProfile() {
    if (importing || volt) return
    importing = true
    try {
      const result = await dialog.showOpenDialog(win, {
        title: importLabel, properties: ['openFile'],
        filters: [{ name: zh ? '桌宠配置' : 'Pet profile', extensions: ['json'] }]
      })
      if (result.canceled || !result.filePaths.length) return
      const text = await readProfile(result.filePaths[0])
      if (!win.isDestroyed()) page.send('import-profile', text)
    } catch {
      if (!win.isDestroyed()) {
        await dialog.showMessageBox(win, {
          type: 'warning', title: 'Deskling',
          message: zh ? '无法读取桌宠配置' : 'Could not read this pet profile',
          detail: zh ? '请选择可读取的 UTF-8 .json 文件，大小不超过 16 KiB。'
            : 'Choose a readable UTF-8 .json file no larger than 16 KiB.'
        })
      }
    } finally {
      importing = false
    }
  }

  const fallbackName = zh ? '小奶豆' : 'Milk Bean'
  const names = {
    pet: fallbackName, miso: 'Miso',
    calico: require('./examples/calico.json').name + (zh ? ' · 三花猫' : ' · Calico cat'),
    corgi: require('./examples/corgi.json').name + (zh ? ' · 柯基' : ' · Corgi'),
    lop: require('./examples/lop.json').name + (zh ? ' · 垂耳兔' : ' · Lop rabbit'),
    pikachu: zh ? '大侦探皮卡丘' : 'Detective Pikachu',
    lamb: zh ? '懒羊羊' : 'Lazy Goat',
    custom: ''
  }
  const clean = text => typeof text === 'string'
    ? text.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 48) : ''
  let current = 'pet'
  page.ipc.on('current-character', (event, id, petName, customName) => {
    if (event.senderFrame !== page.mainFrame || !Object.hasOwn(names, id)) return
    const custom = clean(customName)
    if (id === 'custom' && !custom) return
    if (volt && id !== 'pikachu') finishVolt()
    names.pet = clean(petName) || fallbackName
    names.custom = custom
    current = id
  })
  page.on('context-menu', () => {
    if (importing || volt) return
    const submenu = Object.entries(names).filter(([, name]) => name).map(([id, name]) => ({
      label: name.replaceAll('&', '&&'), type: 'radio', checked: id === current,
      click: () => { if (id !== current) page.send('choose-character', id) }
    }))
    Menu.buildFromTemplate([
      { label: zh ? '切换形象' : 'Switch pet', submenu },
      { label: importLabel, click: importProfile },
      { type: 'separator' },
      { id: 'spin', label: zh ? '转个圈' : 'Spin', click: () => page.send('spin') },
      { id: 'sleep', label: zh ? '睡觉 / 醒来' : 'Sleep / wake', click: () => page.send('toggle-sleep') },
      ...(current === 'pikachu' ? [{
        id: 'volt', label: zh ? '十万伏特 · 击碎屏幕（含闪光）' : 'Thunderbolt · Crack screen (flashes)',
        click: startVolt
      }] : []),
      { type: 'separator' },
      { id: 'reload', label: zh ? '重新加载' : 'Reload', click: loadStudio },
      { id: 'quit', label: zh ? '退出 Deskling' : 'Quit Deskling', click: () => app.quit() }
    ]).popup({ window: win })
  })
  page.on('before-input-event', (event, key) => {
    if (importing || key.type !== 'keyDown' || key.key !== 'Escape' || key.isAutoRepeat) return
    if (!volt) return app.quit()
    event.preventDefault()
    finishVolt()
  })

  // All coordinates are display points. Clamp dragging against the display
  // under the cursor, including displays to the left of the primary one.
  let drag = null, last, ignoring = false
  function ignore(value) {
    if (value === ignoring) return
    win.setIgnoreMouseEvents(value)
    ignoring = value
  }

  // Only the native menu can expand the window. The renderer can only
  // acknowledge completion of its own playback, never supply window bounds.
  function startVolt() {
    if (current !== 'pikachu' || importing || drag || volt || win.isDestroyed()) return
    const home = win.getBounds()
    const { workArea } = screen.getDisplayMatching(home)
    const id = ++sequence
    volt = { id, home, ignoring, origin: screen.getCursorScreenPoint(),
      timeout: setTimeout(() => { if (volt?.id === id) finishVolt() }, 7000) }
    try {
      ignore(true)
      win.setBounds(workArea)
      const bounds = win.getBounds()
      page.send('volt', {
        x: home.x + home.width / 2 - bounds.x,
        y: home.y + home.height / 2 - bounds.y,
        size: home.height
      }, id)
    } catch {
      finishVolt()
    }
  }
  function finishVolt(notify = true) {
    if (!volt) return
    const state = volt
    volt = null
    clearTimeout(state.timeout)
    if (win.isDestroyed()) return
    win.setBounds(state.home)
    ignore(state.ignoring)
    last = null
    if (notify && !page.isDestroyed() && !page.isCrashed()) page.send('volt', null)
  }
  page.ipc.on('end-volt', (event, id) => {
    if (event.senderFrame === page.mainFrame && volt?.id === id) finishVolt(false)
  })
  function displayChanged() {
    if (!volt) return
    // A removed display may leave the old position completely off screen.
    const { home } = volt
    const area = screen.getDisplayMatching(home).workArea
    home.x = Math.max(area.x, Math.min(home.x, area.x + area.width - home.width))
    home.y = Math.max(area.y, Math.min(home.y, area.y + area.height - home.height))
    finishVolt()
  }
  screen.on('display-removed', displayChanged)
  screen.on('display-metrics-changed', displayChanged)
  win.on('unresponsive', () => finishVolt())
  page.on('render-process-gone', () => {
    if (!volt) return
    finishVolt(false)
    if (!page.isDestroyed()) page.reload()
  })
  page.ipc.on('drag-start', event => {
    if (importing || volt || event.senderFrame !== page.mainFrame) return
    const p = screen.getCursorScreenPoint()
    const [x, y] = win.getPosition()
    drag = { x: p.x - x, y: p.y - y }
  })
  function release() { drag = null; last = null }
  page.ipc.on('drag-end', event => { if (event.senderFrame === page.mainFrame) release() })
  win.on('blur', release)
  page.on('did-start-loading', () => {
    finishVolt(false)
    current = 'pet'
    release()
  })
  page.on('did-finish-load', release)
  function follow() {
    if (importing) return
    const p = screen.getCursorScreenPoint()
    if (volt) {
      if (Math.hypot(p.x - volt.origin.x, p.y - volt.origin.y) >= 100) finishVolt()
      return
    }
    if (last && p.x === last.x && p.y === last.y) return
    last = p
    if (drag) {
      const a = screen.getDisplayNearestPoint(p).workArea
      const x = Math.max(a.x, Math.min(a.x + a.width - size, p.x - drag.x))
      const y = Math.max(a.y, Math.min(a.y + a.height - size, p.y - drag.y))
      win.setPosition(x, y)
      return
    }
    const [left, top] = win.getPosition()
    const x = p.x - left, y = p.y - top
    ignore(Math.hypot(x - size / 2, y - size / 2) > 82)
    page.send('pointer', x, y)
  }
  const timer = setInterval(follow, 32)
  win.on('closed', () => {
    clearInterval(timer)
    clearTimeout(volt?.timeout)
    screen.off('display-removed', displayChanged)
    screen.off('display-metrics-changed', displayChanged)
  })
  win.once('ready-to-show', () => win.showInactive())
  loadStudio()
})
