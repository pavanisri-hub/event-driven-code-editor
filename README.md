# Keyboard Code Editor

## Objective

The objective of this project is to build a browser-based code editor that supports complex, VS Code-style keyboard shortcuts and input scenarios. This project demonstrates a deep understanding of JavaScript keyboard events (`keydown`, `input`, `composition`), state management for undo/redo functionality, and performance optimization using debouncing. The goal is to create a responsive, keyboard-driven web application similar to modern IDEs, collaborative editors, and productivity tools.

---

## Background

Modern web applications such as Visual Studio Code, Google Docs, and Notion rely heavily on advanced keyboard event handling to deliver a seamless user experience. Understanding the browser event model is essential for building powerful and intuitive interfaces.

The main challenge in this project is correctly handling different types of keyboard events:

- `keydown` is used for shortcuts and non-character keys and allows preventing default browser actions.
- `input` is used for detecting all content changes including typing and pasting.
- `compositionstart`, `compositionupdate`, and `compositionend` are used to support IME input for languages like Japanese, Chinese, and Korean.

This project combines all these aspects with proper state management and performance optimization to build a fully functional editor.

---

## Features Implemented

### Editor and Dashboard UI
- A main editor container with a text input area.
- A real-time event debugging dashboard.
- The UI is split into two sections: editor (left) and event dashboard (right).

### Keyboard Event Logging
- Logs the following events in real time:
  - keydown
  - keyup
  - input
  - compositionstart
  - compositionupdate
  - compositionend

### Keyboard Shortcuts
The editor supports the following shortcuts (both Ctrl and Cmd for cross-platform support):

- Save: Ctrl+S / Cmd+S
- Undo: Ctrl+Z / Cmd+Z
- Redo: Ctrl+Shift+Z / Cmd+Shift+Z
- Toggle Comment: Ctrl+/ / Cmd+/
- Chord Shortcut: Ctrl+K followed by Ctrl+C / Cmd+K followed by Cmd+C

### Text Editing Behavior
- Tab inserts 2 spaces
- Shift+Tab removes 2 spaces
- Enter preserves indentation of the previous line
- Paste and typing handled using the `input` event

### Undo / Redo System
- Implemented using undo and redo stacks
- Each change creates a new history entry
- Exposed global function:
  - `window.getEditorState()`

### Performance Optimization
- Syntax highlighting simulation is debounced with 150ms delay
- Exposed global function:
  - `window.getHighlightCallCount()`

### Accessibility
- Uses ARIA roles:
  - `role="textbox"`
  - `aria-multiline="true"`
- Editor remains focused during Tab operations

---

## Project Structure

root/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   ├── index.css
│   └── assets/
│
├── public/
│
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── package.json
├── package-lock.json
├── index.html
├── vite.config.js
└── README.md

---

## Docker Setup

### docker-compose.yml
- Defines a single service called `app`
- Maps port `3000:3000`
- Mounts project volume and node_modules
- Sets `NODE_ENV=development`
- Includes a healthcheck using curl

### Dockerfile
- Uses `node:20-alpine`
- Installs curl for healthcheck
- Installs dependencies
- Runs Vite dev server on port 3000

---

## Environment Variables

File: `.env.example`

APP_PORT=3000

---

## How to Run the Project

### Using Docker

docker-compose up --build

Then open:

http://localhost:3000

---

### Without Docker

npm install npm run dev

---

## Testing the Features

### Event Logging
1. Focus the editor
2. Press any key
3. Verify the event appears in the dashboard

### Save Shortcut
- Press Ctrl+S or Cmd+S
- Browser save dialog must not open
- Dashboard logs "Action: Save"

### Tab / Shift+Tab
- Tab adds 2 spaces
- Shift+Tab removes 2 spaces
- Focus remains inside editor

### Enter Indentation
- Press Enter on an indented line
- New line preserves indentation

### Undo / Redo
- Type text
- Press Ctrl+Z or Cmd+Z to undo
- Press Ctrl+Shift+Z or Cmd+Shift+Z to redo

### Comment Toggle
- Press Ctrl+/ or Cmd+/
- Adds or removes `//` at line start

### Chord Shortcut
- Press Ctrl+K then Ctrl+C within 2 seconds
- Logs "Action: Chord Success"

### Debounce Test
- Rapidly type multiple characters
- `window.getHighlightCallCount()` should return 1

---

## Design Decisions

- Used `textarea` instead of contenteditable for simpler cursor handling
- Used `keydown` for all shortcut detection
- Used `input` for text updates and history tracking
- Used `useRef` for undo/redo stacks to avoid re-renders
- Used debouncing for performance optimization
- Used global window functions for test verification

---

## Accessibility Considerations

- Proper ARIA roles used for screen readers
- Keyboard-only navigation supported
- Focus remains inside editor during indentation

---

## Conclusion

This project successfully implements a fully functional browser-based code editor with advanced keyboard handling, state management, and performance optimization. It replicates key features found in professional code editors and demonstrates a strong understanding of browser events and modern frontend development practices.


