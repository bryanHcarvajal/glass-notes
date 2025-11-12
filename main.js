const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs'); 
const documentsPath = app.getPath('documents');
const storagePath = path.join(documentsPath, 'GlassNotes');

function initializeStorage() {
  if (!fs.existsSync(storagePath)) {
    fs.mkdirSync(storagePath, { recursive: true });
    console.log('Carpeta de almacenamiento creada en:', storagePath);
  }
}


let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    minWidth: 720,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    frame: false,
    transparent: true,
    backgroundColor: '#00000000'
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  initializeStorage(); 
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});


ipcMain.handle('toggle-always-on-top', () => {
  const isAlwaysOnTop = !mainWindow.isAlwaysOnTop();
  mainWindow.setAlwaysOnTop(isAlwaysOnTop);
  return isAlwaysOnTop;
});

ipcMain.handle('close-app', () => {
  mainWindow.close();
});


ipcMain.handle('load-data', (event, fileName) => {
  const filePath = path.join(storagePath, fileName);
  try {
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(fileData);
    }
    return []; 
  } catch (error) {
    console.error(`Error al cargar el archivo ${fileName}:`, error);
    return []; 
  }
});

ipcMain.handle('save-data', (event, fileName, data) => {
  const filePath = path.join(storagePath, fileName);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error al guardar el archivo ${fileName}:`, error);
  }
});