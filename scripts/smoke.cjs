'use strict'
// Run the actual desktop entry in an isolated profile. No desktop capture,
// real cursor movement, user dialogs, or interaction with another instance.
const { app, Menu, screen, dialog } = require('electron')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'deskling-smoke-'))
app.setPath('appData', profile)
app.setPath('userData', profile)
app.dock?.hide()
let menu, point = { x: 0, y: 0 }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
function fail(error) {
  console.error(error)
  app.exit(1)
}
process.on('uncaughtException', fail)
process.on('unhandledRejection', fail)
setTimeout(() => fail('Timed out waiting for Deskling'), 30000).unref()
app.whenReady().then(() => {
  screen.getCursorScreenPoint = () => ({ ...point })
  Menu.prototype.popup = function () { menu = this }
  dialog.showOpenDialog = async () => ({
    canceled: false, filePaths: [path.resolve(__dirname, '../examples/toast.json')]
  })
  dialog.showMessageBox = async (_, options) => fail(options.message)
})
app.once('browser-window-created', (_, win) => {
  win.showInactive = () => {}
  const page = win.webContents
  console.log('Created test window')
  page.on('did-fail-load', (_, code, reason) => fail('Failed to load ' + code + ' ' + reason))
  page.on('console-message', e => { if (e.level === 'error') console.error(e.message) })
  const run = js => page.executeJavaScript(js)
  const open = () => { page.emit('context-menu', {}, {}); return menu.items }
  const until = async condition => {
    for(let i = 0; i < 50; i++){
      if (await run(condition)) return
      await wait(80)
    }
    throw Error('Not observed: ' + condition)
  }
  page.on('render-process-gone', (_, info) => fail(info.reason))
  page.once('did-finish-load', async () => {
    console.log('Loaded preview')
    assert.equal(win.isVisible(), false)
    assert.equal(win.isAlwaysOnTop(), true)
    assert.deepEqual(win.getSize(), [200,200])
    const prefs = page.getLastWebPreferences()
    assert.ok(prefs.sandbox && prefs.contextIsolation && !prefs.nodeIntegration)
    assert.ok(await run("typeof require === 'undefined' && typeof process === 'undefined' && !!window.petHost"))
    await until("document.documentElement.classList.contains('desktop') && document.querySelector('#problem').hidden")
    assert.equal(await run('getComputedStyle(document.body).backgroundColor'), 'rgba(0, 0, 0, 0)')
    await until("document.querySelector('canvas').getContext('webgl2')?.drawingBufferWidth === 400")
    console.log('Initialized WebGL')
    const [x,y] = win.getPosition()
    point = { x:x+100, y:y+100 }
    await wait(150)
    await run('window.petHost.beginDrag()')
    await wait(100)
    point.x -= 55
    point.y -= 45
    await wait(210)
    await run('window.petHost.endDrag()')
    assert.deepEqual(win.getPosition(), [x-55,y-45])
    console.log('Dragged pet')
    open()[0].submenu.items[1].click()
    await until("document.title === 'Deskling · Miso'")
    console.log('Selected Miso')
    open()[1].click()
    await until("document.title === 'Deskling · Toast'")
    await wait(150)
    const petItem = name => open()[0].submenu.items.find(item => item.label.split(' · ')[0] === name)
    assert.equal(petItem('Toast').checked, true)
    open().find(item=>item.id==='sleep').click()
    await until("!document.querySelector('#dream').hidden")
    open().find(item=>item.id==='spin').click()
    await until("document.querySelector('#dream').hidden")
    console.log('Exercised import, sleep, spin')
    async function reloadAs(name) {
      const reload = new Promise(resolve => page.once('did-finish-load',resolve))
      open().find(item=>item.id==='reload').click()
      await reload
      await until(`document.title === 'Deskling · ${name}' && document.querySelector('#problem').hidden`)
    }
    await reloadAs('Toast')
    for (const [id, name] of [['calico','Helmet'], ['corgi','Stanley'], ['lop','Ink']]) {
      petItem(name).click()
      await until(`document.querySelector('#character').value === '${id}'`)
      const exported = await run(`(async () => {
        const click = HTMLAnchorElement.prototype.click
        const create = URL.createObjectURL
        let blob
        try {
          HTMLAnchorElement.prototype.click = () => {}
          URL.createObjectURL = file => { blob = file; return create(file) }
          document.querySelector('#save').click()
          return await blob.text()
        } finally {
          HTMLAnchorElement.prototype.click = click
          URL.createObjectURL = create
        }
      })()`)
      assert.deepEqual(JSON.parse(exported), require('../examples/' + id + '.json'))
    }
    await reloadAs('Ink')
    petItem('Toast').click()
    await until("document.title === 'Deskling · Toast'")
    console.log('PASS desktop WebGL, IPC drag, import, menus, sleep, spin, examples, export, reload')
    open().find(item=>item.id==='quit').click()
  })
})
require('../desktop.cjs')
