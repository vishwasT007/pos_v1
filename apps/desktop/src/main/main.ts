import { app, BrowserWindow, Menu, ipcMain, dialog, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron/remote/main'
import { initialize, enable } from '@electron/remote/main'
import Store from 'electron-store'
import { autoUpdater } from 'electron-updater'

// Initialize electron-remote
initialize()

// Store for app settings
const store = new Store()

// Global reference to main window
let mainWindow: BrowserWindow | null = null

// Development mode check
const isDev = process.env.NODE_ENV === 'development'

// App settings
const appSettings = {
  width: store.get('window.width', 1200) as number,
  height: store.get('window.height', 800) as number,
  x: store.get('window.x', undefined) as number | undefined,
  y: store.get('window.y', undefined) as number | undefined,
  isMaximized: store.get('window.isMaximized', false) as boolean
}

function createMainWindow(): void {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: appSettings.width,
    height: appSettings.height,
    x: appSettings.x,
    y: appSettings.y,
    minWidth: 800,
    minHeight: 600,
    show: false, // Don't show until ready
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: true,
      preload: join(__dirname, 'preload.js')
    },
    icon: join(__dirname, '../assets/icon.png'),
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    title: 'Krushi Kendra Management Software'
  })

  // Enable remote module for this window
  enable(mainWindow.webContents)

  // Load the app
  if (isDev) {
    // Development: Load from Vite dev server
    mainWindow.loadURL('http://localhost:5173')
    // Open DevTools in development
    mainWindow.webContents.openDevTools()
  } else {
    // Production: Load from built files
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    
    // Check for updates
    if (!isDev) {
      checkForUpdates()
    }
  })

  // Handle window close
  mainWindow.on('close', () => {
    // Save window state
    if (mainWindow) {
      const bounds = mainWindow.getBounds()
      store.set('window.width', bounds.width)
      store.set('window.height', bounds.height)
      store.set('window.x', bounds.x)
      store.set('window.y', bounds.y)
      store.set('window.isMaximized', mainWindow.isMaximized())
    }
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  // Create application menu
  createApplicationMenu()
}

function createApplicationMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Sale',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow?.webContents.send('menu-action', 'new-sale')
          }
        },
        {
          label: 'New Purchase',
          accelerator: 'CmdOrCtrl+Shift+N',
          click: () => {
            mainWindow?.webContents.send('menu-action', 'new-purchase')
          }
        },
        {
          label: 'Backup Database',
          accelerator: 'CmdOrCtrl+B',
          click: () => {
            mainWindow?.webContents.send('menu-action', 'backup-database')
          }
        },
        {
          label: 'Restore Database',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow?.webContents.send('menu-action', 'restore-database')
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit()
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectall' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' },
        { type: 'separator' },
        { role: 'front' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            showAboutDialog()
          }
        },
        {
          label: 'Check for Updates',
          click: () => {
            checkForUpdates()
          }
        },
        {
          label: 'Documentation',
          click: () => {
            shell.openExternal('https://github.com/your-repo/docs')
          }
        }
      ]
    }
  ]

  // Add macOS specific menu items
  if (process.platform === 'darwin') {
    template.unshift({
      label: app.getName(),
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideothers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    })
  }

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function showAboutDialog(): void {
  dialog.showMessageBox(mainWindow!, {
    type: 'info',
    title: 'About Krushi Kendra',
    message: 'Krushi Kendra Management Software',
    detail: `Version: ${app.getVersion()}\n\nA comprehensive management solution for agricultural input stores.\n\nBuilt with Electron and React.`,
    buttons: ['OK']
  })
}

function checkForUpdates(): void {
  if (isDev) return

  autoUpdater.checkForUpdatesAndNotify()
  
  autoUpdater.on('update-available', () => {
    dialog.showMessageBox(mainWindow!, {
      type: 'info',
      title: 'Update Available',
      message: 'A new version is available. The application will restart to install the update.',
      buttons: ['OK']
    })
  })

  autoUpdater.on('update-downloaded', () => {
    dialog.showMessageBox(mainWindow!, {
      type: 'info',
      title: 'Update Ready',
      message: 'Update downloaded. The application will restart to install the update.',
      buttons: ['Restart']
    }).then(() => {
      autoUpdater.quitAndInstall()
    })
  })

  autoUpdater.on('error', (err) => {
    console.error('AutoUpdater error:', err)
  })
}

// IPC handlers
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

ipcMain.handle('get-app-path', () => {
  return app.getAppPath()
})

ipcMain.handle('get-user-data-path', () => {
  return app.getPath('userData')
})

ipcMain.handle('show-open-dialog', async (options: Electron.OpenDialogOptions) => {
  if (!mainWindow) return { canceled: true, filePaths: [] }
  return await dialog.showOpenDialog(mainWindow, options)
})

ipcMain.handle('show-save-dialog', async (options: Electron.SaveDialogOptions) => {
  if (!mainWindow) return { canceled: true, filePath: undefined }
  return await dialog.showSaveDialog(mainWindow, options)
})

ipcMain.handle('show-message-box', async (options: Electron.MessageBoxOptions) => {
  if (!mainWindow) return { response: 0 }
  return await dialog.showMessageBox(mainWindow, options)
})

ipcMain.handle('get-store-value', (key: string) => {
  return store.get(key)
})

ipcMain.handle('set-store-value', (key: string, value: any) => {
  store.set(key, value)
  return true
})

ipcMain.handle('delete-store-value', (key: string) => {
  store.delete(key)
  return true
})

// App event handlers
app.whenReady().then(() => {
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  // Cleanup before quitting
  if (mainWindow) {
    const bounds = mainWindow.getBounds()
    store.set('window.width', bounds.width)
    store.set('window.height', bounds.height)
    store.set('window.x', bounds.x)
    store.set('window.y', bounds.y)
    store.set('window.isMaximized', mainWindow.isMaximized())
  }
})

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault()
    shell.openExternal(navigationUrl)
  })
})

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  dialog.showErrorBox('Error', 'An unexpected error occurred. Please restart the application.')
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})
