# How to Run the Desktop App

## Important: Use the Correct Command

⚠️ **DO NOT run `npm run dev`** - This will open Chrome/browser!

✅ **DO run one of these commands for the desktop app:**

### Option 1: Run Electron Desktop App (Recommended)
```bash
npm run electron:dev
```
or
```bash
npm start
```

This will:
1. Build the Electron main process
2. Start the Vite dev server
3. Launch Electron as a desktop app (NOT in Chrome)

### Option 2: Build and Run Production Version
```bash
npm run electron:build
```

Then run the built app from the `release` folder.

## What Should Happen

When you run `npm run electron:dev`:
- ✅ A native desktop window will open (NOT Chrome)
- ✅ The window will be titled "Electron Facial Recognition"
- ✅ Window size: 1280x720 (resizable)
- ✅ Your webcam feed will appear in the desktop window
- ✅ Face landmarks will be detected and displayed

## Troubleshooting

If Chrome still opens:
1. Make sure you're running `npm run electron:dev` or `npm start`, NOT `npm run dev`
2. Check that Electron is installed: `npm list electron`
3. Try closing any existing Chrome windows first
4. Make sure port 5173 is available (Vite dev server port)

