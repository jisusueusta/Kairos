import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getNotes: () => ipcRenderer.invoke('db-get-notes'),
  addNote: (content: string) => ipcRenderer.invoke('db-add-note', content),
});
