'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Exercise the actual main/preload code without a GUI or an Electron install.
const root = path.join(__dirname, '..')
async function shell(locale = 'en-US') {
  const state = {
    paths: {}, cursor: { x: 784, y: 584 }, messages: [], warnings: [], opened: 0, closed: 0,
    files: { canceled: true }, content: Buffer.from('{}')
  }
  const app = Object.assign(new EventEmitter(), {
    getPath: key => key === 'appData' ? 'app-data' : state.paths[key],
    setPath: (key, value) => { state.paths[key] = value },
    setName: name => { state.name = name }, getName: () => state.name,
    getLocale: () => locale, quit: () => { state.quit = true },
    whenReady: () => Promise.resolve()
  })
  const ipc = new EventEmitter()
  const page = Object.assign(new EventEmitter(), {
    ipc: new EventEmitter(), mainFrame: {}, session: {
      setPermissionRequestHandler(fn) { state.request = fn },
      setPermissionCheckHandler(fn) { state.check = fn }
    },
    setWindowOpenHandler(fn) { state.popup = fn },
    isDestroyed: () => false, isCrashed: () => false,
    reload() { state.reloaded = true },
    send(channel, ...args) {
      state.messages.push([channel, ...args])
      ipc.emit(channel, { sender: page }, ...args)
    }
  })
  state.page = page
  ipc.send = (channel, ...args) => page.ipc.emit(channel, { senderFrame: page.mainFrame }, ...args)
  class BrowserWindow extends EventEmitter {
    constructor(options) {
      super()
      state.win = this
      state.options = options
      this.webContents = page
      this.setBounds(options)
    }
    getBounds() { return { x: state.position[0], y: state.position[1], ...state.size } }
    setBounds({x, y, width, height}) {
      state.size = {width, height}
      this.setPosition(x, y)
    }
    getPosition() { return state.position }
    setPosition(x, y) { state.position = [x, y] }
    setIgnoreMouseEvents(value) { state.ignoring = value }
    isDestroyed() { return false }
    showInactive() { state.visible = true }
    loadFile(file) { state.reloaded = state.file === file; state.file = file }
  }
  const electron = {
    app, BrowserWindow, ipcRenderer: ipc,
    contextBridge: { exposeInMainWorld(key, value) { state[key] = value } },
    Menu: { buildFromTemplate(template) { return { popup() { state.menu = template } } } },
    screen: Object.assign(new EventEmitter(), {
      getPrimaryDisplay: () => ({ workArea: { x: 0, y: 0, width: 900, height: 700 } }),
      getDisplayNearestPoint: () => ({ workArea: { x: -900, y: 0, width: 900, height: 700 } }),
      getDisplayMatching: rect => rect.x < 0 ? state.screen.getDisplayNearestPoint() : state.screen.getPrimaryDisplay(),
      getCursorScreenPoint: () => ({ ...state.cursor })
    }),
    dialog: {
      showOpenDialog: async () => state.files,
      showMessageBox: async (_, message) => state.warnings.push(message)
    }
  }
  state.screen = electron.screen
  const modules = {
    './examples/calico.json': require('../examples/calico.json'),
    './examples/corgi.json': require('../examples/corgi.json'),
    './examples/lop.json': require('../examples/lop.json'),
    electron, 'node:path': path, 'node:util': require('node:util'),
    'node:fs': { mkdirSync(dir) { state.dir = dir } },
    'node:fs/promises': {
      async open(file, mode) {
        assert.equal(mode, 'r')
        assert.equal(file, state.files.filePaths[0])
        state.opened++
        return {
          async stat() { return { isFile: () => true, size: state.content.length } },
          async read(bytes, offset, length, position) {
            // Split the read to verify the host handles partial reads.
            return { bytesRead: state.content.copy(bytes, offset, position, position + Math.min(9, length)) }
          },
          async close() { state.closed++ }
        }
      }
    }
  }
  for (const file of ['desktop.cjs', 'preload.cjs']) {
    vm.runInNewContext(readFileSync(path.join(root, file), 'utf8'), {
      __dirname: root, Buffer, require: key => modules[key],
      setTimeout(fn, ms) { state.timeout = {fn, ms}; return state.timeout },
      clearTimeout(timer) { if (state.timeout === timer) state.timeout = null },
      setInterval: fn => { state.tick = fn }, clearInterval: () => { state.tick = null }
    }, { filename: file })
  }
  await app.whenReady()
  state.openMenu = () => { state.menu = null; page.emit('context-menu'); return state.menu }
  state.pets = () => state.openMenu().find(item => item.submenu).submenu
  return state
}

test('local, isolated window and a narrow renderer bridge', async () => {
  const s = await shell()
  assert.equal(s.file, path.join(root, 'index.html'))
  assert.equal(s.dir, path.join('app-data', 'Deskling-Community'))
  assert.equal(s.paths.userData, s.dir)
  assert.equal(s.paths.sessionData, s.dir)
  assert.ok(s.options.transparent && !s.options.frame && s.options.alwaysOnTop)
  const prefs = s.options.webPreferences
  assert.ok(prefs.contextIsolation && prefs.sandbox && !prefs.nodeIntegration)
  assert.equal(s.popup().action, 'deny')
  assert.equal(s.check(), false)
  assert.deepEqual(Object.keys(s.petHost).sort(), [
    'beginDrag', 'endDrag', 'endVolt', 'onCharacter', 'onImport', 'onSleep', 'onSpin', 'onVolt', 'pointer', 'setCharacter'
  ])
})

test('only the main frame sets names and menu selection, callbacks receive no IPC objects', async () => {
  const s = await shell('zh-CN')
  const host = s.petHost
  const calls = []
  host.onCharacter((...args) => calls.push(args))
  host.onSpin((...args) => calls.push(args))
  host.onSleep((...args) => calls.push(args))
  assert.equal(s.pets().length, 7)
  host.setCharacter('custom', '豆豆', '小橙')
  s.page.ipc.emit('current-character', { senderFrame: {} }, 'miso', 'bad', '')
  host.setCharacter('unknown', 'bad', '')
  const menu = s.openMenu()
  const pets = menu.find(item => item.label === '切换形象').submenu
  assert.deepEqual(Array.from(pets, p => p.label), [
    '豆豆', 'Miso', 'Helmet · 三花猫', 'Stanley · 柯基', 'Ink · 垂耳兔', '大侦探皮卡丘', '懒羊羊', '小橙'
  ])
  assert.equal(pets.find(p => p.checked).label, '小橙')
  pets.find(p => p.label === 'Miso').click()
  for (const label of ['转个圈', '睡觉 / 醒来', '重新加载', '退出 Deskling']) {
    menu.find(item => item.label === label).click()
  }
  assert.deepEqual(calls, [['miso'], [], []])
  assert.ok(s.reloaded && s.quit)
})

test('built-in characters and photo examples switch by ID without replacing the custom slot', async () => {
  const s = await shell()
  const chosen = []
  s.petHost.onCharacter(id => {
    chosen.push(id)
    s.petHost.setCharacter(id, 'Milk Bean', 'Toast')
  })
  s.petHost.setCharacter('custom', 'Milk Bean', 'Toast')
  for (const label of ['Detective Pikachu', 'Lazy Goat', 'Helmet · Calico cat', 'Stanley · Corgi', 'Ink · Lop rabbit', 'Toast']) {
    s.pets().find(p => p.label === label).click()
    const checked = s.pets().filter(p => p.checked)
    assert.deepEqual(Array.from(checked, p => p.label), [label])
    // Choosing the current pet again must leave the renderer alone.
    checked.find(p => p.label === label).click()
  }
  assert.deepEqual(chosen, ['pikachu', 'lamb', 'calico', 'corgi', 'lop', 'custom'])
})

test('only picker-selected UTF-8 JSON text reaches the page, with a 16 KiB limit', async () => {
  const s = await shell()
  const picked = []
  s.petHost.onImport((...args) => picked.push(args))
  const choose = s.openMenu().find(item => item.label === 'Import JSON…').click
  await choose()
  assert.equal(s.opened, 0)
  s.files = { canceled: false, filePaths: ['photo.jpg'] }
  await choose()
  assert.equal(s.opened, 0)
  s.files.filePaths = ['sample.JSON']
  for (const value of [Buffer.alloc(0), Buffer.alloc(16385), Buffer.from([0xff])]) {
    s.content = value
    await choose()
  }
  assert.equal(s.warnings.length, 4)
  assert.deepEqual(picked, [])
  const json = '{"name":"豆豆"}'
  s.content = Buffer.from(json + ' '.repeat(16384 - Buffer.byteLength(json)))
  await choose()
  assert.deepEqual(picked, [[s.content.toString()]])
  assert.equal(s.opened, s.closed)
})

test('cursor tracking, click-through and dragging to a display with negative X', async () => {
  const s = await shell()
  const samples = []
  s.petHost.pointer((...args) => samples.push(args))
  s.tick()
  s.tick()
  assert.deepEqual(samples, [[100, 100]])
  s.petHost.beginDrag()
  s.cursor = { x: -890, y: 695 }
  s.tick()
  assert.deepEqual(s.position, [-900, 500])
  s.petHost.endDrag()
  s.tick()
  assert.equal(s.ignoring, true)
  s.cursor = { x: -800, y: 600 }
  s.tick()
  assert.equal(s.ignoring, false)
  s.win.emit('closed')
  assert.equal(s.tick, null)
})

test('Thunderbolt is a manual command for the built-in Pikachu, with an end-only bridge', async () => {
  const s = await shell()
  const host = s.petHost, calls = []
  host.onVolt((...args) => calls.push(args))
  const command = () => s.openMenu().find(item => item.id === 'volt')
  for (const id of ['pet','miso','calico','corgi','lop','lamb','custom']) {
    host.setCharacter(id, 'Milk Bean', 'Detective Pikachu')
    assert.equal(command(), undefined)
  }
  host.setCharacter('pikachu')
  const start = command()
  assert.equal(start.label, 'Thunderbolt · Crack screen (flashes)')
  host.beginDrag()
  start.click()
  host.endDrag()
  host.setCharacter('lamb')
  start.click()
  host.setCharacter('pikachu')
  assert.deepEqual(calls, [])
  s.win.setPosition(-850, 70)
  s.cursor = {x:-750, y:170}
  const home = s.win.getBounds()
  start.click()
  start.click()
  assert.equal(s.openMenu(), null)
  assert.equal(s.ignoring, true)
  assert.deepEqual(s.win.getBounds(), s.screen.getDisplayNearestPoint().workArea)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].length, 1)
  assert.deepEqual({...calls[0][0]}, {x:150, y:170, size:200})
  const id = s.messages.at(-1)[2]
  s.page.ipc.emit('end-volt', {senderFrame:{}}, id)
  assert.equal(s.ignoring, true)
  host.endVolt()
  assert.deepEqual(s.win.getBounds(), home)
  assert.equal(s.ignoring, false)
  assert.equal(s.timeout, null)
  assert.equal(calls.length, 1)
  command().click()
  s.page.ipc.emit('end-volt', {senderFrame:s.page.mainFrame}, id)
  assert.equal(s.ignoring, true)
  host.endVolt()
  assert.equal(s.ignoring, false)
})

test('Escape cancels Thunderbolt without quitting, then normal controls work again', async () => {
  const s = await shell('zh-CN')
  s.petHost.setCharacter('pikachu')
  const command = s.openMenu().find(item => item.id === 'volt')
  assert.equal(command.label, '十万伏特 · 击碎屏幕（含闪光）')
  const home = s.win.getBounds()
  let prevented = false
  const escape = (isAutoRepeat = false) => s.page.emit('before-input-event',
    {preventDefault: () => { prevented = true }}, {type:'keyDown', key:'Escape', isAutoRepeat})
  command.click()
  escape()
  escape(true)
  assert.ok(prevented && !s.quit)
  assert.deepEqual(s.messages.at(-1), ['volt',null])
  assert.deepEqual(s.win.getBounds(), home)
  s.petHost.beginDrag()
  s.cursor = {x:-800, y:300}
  s.tick()
  s.petHost.endDrag()
  assert.deepEqual(s.position, [-900,200])
  assert.ok(s.openMenu())
  escape()
  assert.ok(s.quit)
})

test('Thunderbolt restores the window on movement, timeout, display and renderer changes', async () => {
  const s = await shell()
  const home = s.win.getBounds()
  for (const cancel of [
    () => { s.cursor.x += 99; s.tick(); assert.equal(s.ignoring, true); s.cursor.x++; s.tick() },
    () => s.timeout.fn(),
    () => s.screen.emit('display-metrics-changed'),
    () => s.win.emit('unresponsive'),
    () => s.petHost.setCharacter('pet'),
    () => s.page.emit('did-start-loading'),
    () => s.page.emit('render-process-gone')
  ]) {
    s.petHost.setCharacter('pikachu')
    s.openMenu().find(item => item.id === 'volt').click()
    assert.equal(s.timeout.ms, 7000)
    cancel()
    assert.deepEqual(s.win.getBounds(), home)
    assert.equal(s.ignoring, false)
    assert.equal(s.timeout, null)
  }
  assert.ok(s.reloaded)
  s.win.setPosition(-850, 70)
  s.petHost.setCharacter('pikachu')
  s.openMenu().find(item => item.id === 'volt').click()
  s.screen.getDisplayMatching = s.screen.getPrimaryDisplay
  s.screen.emit('display-removed')
  assert.deepEqual(s.position, [0, 70])
  s.win.emit('closed')
  assert.equal(s.screen.listenerCount('display-removed'), 0)
})
