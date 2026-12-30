import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('clubPenguin', {
  openSettings: () => ipcRenderer.send('open-settings')
});
