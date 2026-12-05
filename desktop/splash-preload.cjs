const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('splash', {
  onState: (callback) =>
    ipcRenderer.on('splash:state', (_event, state) => callback(state)),
  retry: () => ipcRenderer.send('splash:retry'),
  quit: () => ipcRenderer.send('splash:quit'),
  openLog: () => ipcRenderer.invoke('splash:open-log'),
  fit: (height) => ipcRenderer.send('splash:fit', height),
})
