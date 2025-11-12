const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),
  closeApp: () => ipcRenderer.invoke('close-app'),

  loadData: (fileName) => ipcRenderer.invoke('load-data', fileName),
  saveData: (fileName, data) => ipcRenderer.invoke('save-data', fileName, data),
});