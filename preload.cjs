'use strict'
const { contextBridge, ipcRenderer } = require('electron')
let playback = null

// Expose only the specific controls the pet needs, without IPC event objects.
contextBridge.exposeInMainWorld('petHost', {
  beginDrag: () => ipcRenderer.send('drag-start'),
  endDrag: () => ipcRenderer.send('drag-end'),
  pointer: handler => { ipcRenderer.on('pointer', (_, x, y) => handler(x, y)) },
  onSleep: handler => { ipcRenderer.on('toggle-sleep', () => handler()) },
  onSpin: handler => { ipcRenderer.on('spin', () => handler()) },
  onVolt: handler => {
    ipcRenderer.on('volt', (_, home, id) => {
      playback = home ? id : null
      handler(home)
    })
  },
  endVolt: () => {
    if (playback !== null) ipcRenderer.send('end-volt', playback)
    playback = null
  },
  onCharacter: handler => { ipcRenderer.on('choose-character', (_, id) => handler(id)) },
  onImport: handler => { ipcRenderer.on('import-profile', (_, text) => handler(text)) },
  setCharacter: (id, petName, customName) =>
    ipcRenderer.send('current-character', id, petName, customName)
})
