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
setTimeout(() => fail('Timed out waiting for Deskling'), 45000).unref()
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
  page.setBackgroundThrottling(false)
  console.log('Created test window')
  page.on('did-fail-load', (_, code, reason) => fail('Failed to load ' + code + ' ' + reason))
  page.on('console-message', e => { if (e.level === 'error') console.error(e.message) })
  const run = js => page.executeJavaScript(js)
  const open = () => {
    menu = null
    page.emit('context-menu', {}, {})
    assert.ok(menu, 'Expected the pet context menu to open')
    return menu.items
  }
  const petItem = name => {
    const pets = open().find(item => item.submenu).submenu.items
    const item = pets.find(item => item.label.split(' · ')[0] === name)
    assert.ok(item, 'Missing pet in context menu: ' + name)
    return item
  }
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
    petItem('Miso').click()
    await until("document.title === 'Deskling · Miso'")
    console.log('Selected Miso')
    open().find(item => item.label === 'Import JSON…' || item.label === '导入 JSON…').click()
    await until("document.title === 'Deskling · Toast'")
    await wait(150)
    assert.equal(petItem('Toast').checked, true)
    async function sleepAndSpin() {
      open().find(item=>item.id==='sleep').click()
      await until("!document.querySelector('#dream').hidden")
      // Let the model settle all the way into its sleeping pose.
      await wait(1100)
      open().find(item=>item.id==='spin').click()
      await until("document.querySelector('#dream').hidden")
      await wait(350)
      assert.ok(await run("document.querySelector('#problem').hidden"))
    }
    await sleepAndSpin()
    console.log('Exercised import, sleep, spin')
    async function reloadAs(name) {
      const reload = new Promise(resolve => page.once('did-finish-load',resolve))
      open().find(item=>item.id==='reload').click()
      await reload
      await until(`document.title === 'Deskling · ${name}' && document.querySelector('#problem').hidden`)
    }
    await reloadAs('Toast')
    const zh = app.getLocale().startsWith('zh')
    const studioZh = await run("document.documentElement.lang.startsWith('zh')")
    async function thunderbolt() {
      const bounds = win.getBounds()
      const start = async () => {
        // Keep the entire animation in this hidden test window.
        assert.equal(win.isVisible(), false)
        open().find(item => item.id === 'volt').click()
        await until("document.querySelector('body.volting > .volt-front') && !!document.querySelector('body > #stage')")
        assert.deepEqual(win.getBounds(), screen.getDisplayMatching(bounds).workArea)
      }
      const restored = async () => {
        await until("!document.querySelector('body > canvas') && document.querySelector('#space > #stage canvas')?.width === 400")
        assert.deepEqual(win.getBounds(), bounds)
        assert.ok(await run("document.querySelector('#problem').hidden"))
        assert.equal(win.isVisible(), false)
      }
      await start()
      point.x += 120
      await restored()
      point.x -= 120
      await wait(100)
      await start()
      // Allow the complete animation to finish, well before the host watchdog.
      await wait(1200)
      await restored()
      console.log('Restored position and controls after interrupted and complete Thunderbolt')
    }
    for (const [id, enName, zhName] of [['pikachu', 'Detective Pikachu', '大侦探皮卡丘'],
                                       ['lamb', 'Lazy Goat', '懒羊羊']]) {
      const name = zh ? zhName : enName
      petItem(name).click()
      await until(`document.querySelector('#character').value === '${id}'`)
      assert.ok(await run("document.querySelector('#save').hidden"))
      if (id === 'pikachu') await thunderbolt()
      else assert.equal(open().some(item => item.id === 'volt'), false)
      await sleepAndSpin()
      await reloadAs(studioZh ? zhName : enName)
      assert.equal(await run("document.querySelector('#character').value"), id)
      assert.ok(petItem(name).checked)
      // Confirm the restored model has painted opaque pixels on the fresh canvas.
      await until(`(() => {
        const gl = document.querySelector('canvas').getContext('webgl2')
        const line = new Uint8Array(gl.drawingBufferHeight * 4)
        gl.readPixels(gl.drawingBufferWidth / 2, 0, 1, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, line)
        return document.querySelector('#problem').hidden && line.some((v,i) => i % 4 === 3 && v > 128)
      })()`)
      console.log('Restored', id)
    }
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
