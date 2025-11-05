# Electron Facial Recognition

A desktop Electron application built with React, TypeScript, and Vite that accesses your webcam.

## Tech Stack

- **Electron** - Desktop app framework
- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server

## Getting Started

### Installation

```bash
npm install
```

### Development

Run the desktop app in development mode:

```bash
npm start
# or
npm run electron:dev
```

This will:
1. Build the Electron TypeScript files
2. Start the Vite dev server
3. Launch the Electron desktop window

### Building for Production

Build the desktop app for distribution:

```bash
npm run electron:build
```

This creates platform-specific installers in the `release/` directory:
- **macOS**: `.dmg` file
- **Windows**: `.exe` installer (NSIS)
- **Linux**: `.AppImage` file

## Project Structure

```
electron-facial/
├── electron/          # Electron main process
│   ├── main.ts        # Main process entry point
│   └── preload.ts     # Preload script
├── src/               # React application
│   ├── App.tsx        # Main React component
│   ├── main.tsx       # React entry point
│   └── index.css      # Styles
├── index.html         # HTML template
└── vite.config.ts     # Vite configuration
```

## Features

- ✅ Desktop app window (not a web app)
- ✅ Webcam access with permission handling
- ✅ Hot module replacement in development
- ✅ TypeScript throughout
- ✅ Modern React with hooks
- ✅ Production-ready builds

## Scripts

- `npm start` - Run desktop app in development
- `npm run electron:dev` - Same as above
- `npm run build` - Build React app only
- `npm run electron:build` - Build complete desktop app

