import { contextBridge } from 'electron';

// Expose protected methods that allow the renderer process
// to access the Node.js environment in a controlled way
contextBridge.exposeInMainWorld('electronAPI', {
  // Add any APIs you need here in the future
});

