import { ipcRenderer } from 'electron';

ipcRenderer.on('open-settings-from-game', () => {
  ipcRenderer.send('open-settings');
});
