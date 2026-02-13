import { useEffect, useRef, useState } from 'react';
import './index.css';

function App() {
const editorRef = useRef(null);
const logListRef = useRef(null);

const [content, setContent] = useState('');

// ⭐ ADDED — THEME STATE (SAFE)
const [theme, setTheme] = useState('dark');

const undoStack = useRef(['']);
const redoStack = useRef([]);

const typingSessionActive = useRef(false);

const chordActive = useRef(false);
const chordTimer = useRef(null);

const highlightTimer = useRef(null);
const highlightCallCount = useRef(0);

window.getHighlightCallCount = () => highlightCallCount.current;

// ⭐ ADDED — APPLY THEME TO HTML
useEffect(() => {
if (theme === 'light') {
document.documentElement.setAttribute('data-theme', 'light');
} else {
document.documentElement.removeAttribute('data-theme');
}
}, [theme]);

useEffect(() => {
window.getEditorState = () => ({
content,
historySize: undoStack.current.length,
});
}, [content]);

useEffect(() => {
const editor = editorRef.current;

const logEvent = (e, label = e.type) => {
  const entry = document.createElement('div');
  entry.setAttribute('data-test-id', 'event-log-entry');
  entry.textContent = `${label} | key=${e.key || ''}`;
  logListRef.current.appendChild(entry);
  logListRef.current.scrollTop = logListRef.current.scrollHeight;
};

const scheduleHighlight = () => {
  clearTimeout(highlightTimer.current);
  highlightTimer.current = setTimeout(() => {
    highlightCallCount.current += 1;
    typingSessionActive.current = false;
  }, 150);
};

const handleInput = (e) => {
  logEvent(e, 'input');
  highlightCallCount.current = 0;

  const newValue = e.target.value;

  if (!typingSessionActive.current) {
    undoStack.current.push(content);
    redoStack.current = [];
    typingSessionActive.current = true;
  }

  setContent(newValue);
  scheduleHighlight();
};

const handleKeyUp = (e) => {
  logEvent(e, 'keyup');
};

const handleCompositionStart = (e) => {
  logEvent(e, 'compositionstart');
};

const handleCompositionUpdate = (e) => {
  logEvent(e, 'compositionupdate');
};

const handleCompositionEnd = (e) => {
  logEvent(e, 'compositionend');
};

const resetChord = () => {
  chordActive.current = false;
  clearTimeout(chordTimer.current);
  chordTimer.current = null;
};

const handleKeyDown = (e) => {
  logEvent(e, 'keydown');

  const isMac = navigator.platform.toUpperCase().includes('MAC');
  const modifier = isMac ? e.metaKey : e.ctrlKey;
  const key = e.key.toLowerCase();

  if (key === 'enter') {
    e.preventDefault();
    typingSessionActive.current = false;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    const before = content.slice(0, start);
    const after = content.slice(end);

    const currentLine = before.split('\n').pop();
    const indentMatch = currentLine.match(/^\s*/);
    const indent = indentMatch ? indentMatch[0] : '';

    const newContent = before + '\n' + indent + after;

    undoStack.current.push(content);
    redoStack.current = [];
    setContent(newContent);

    requestAnimationFrame(() => {
      const newCursor = start + 1 + indent.length;
      editor.selectionStart = editor.selectionEnd = newCursor;
    });

    return;
  }

  if (key === 'tab') {
    e.preventDefault();
    typingSessionActive.current = false;

    const start = editor.selectionStart;
    const lines = content.split('\n');

    let charCount = 0;
    let lineIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      if (charCount + lines[i].length >= start) {
        lineIndex = i;
        break;
      }
      charCount += lines[i].length + 1;
    }

    if (e.shiftKey) {
      if (lines[lineIndex].startsWith('  ')) {
        lines[lineIndex] = lines[lineIndex].slice(2);

        const newContent = lines.join('\n');

        undoStack.current.push(content);
        redoStack.current = [];
        setContent(newContent);

        requestAnimationFrame(() => {
          editor.selectionStart = editor.selectionEnd =
            Math.max(start - 2, charCount);
        });
      }
    } else {
      lines[lineIndex] = '  ' + lines[lineIndex];

      const newContent = lines.join('\n');

      undoStack.current.push(content);
      redoStack.current = [];
      setContent(newContent);

      requestAnimationFrame(() => {
        editor.selectionStart = editor.selectionEnd = start + 2;
      });
    }

    return;
  }

  if (modifier && key === '/') {
    e.preventDefault();
    typingSessionActive.current = false;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    const before = content.slice(0, start);
    const selected = content.slice(start, end);
    const after = content.slice(end);

    const lines = selected.includes('\n')
      ? selected.split('\n')
      : [content.split('\n')[before.split('\n').length - 1]];

    const allCommented = lines.every(line => line.startsWith('// '));

    const updatedLines = lines.map(line =>
      allCommented
        ? line.replace(/^\/\/\s/, '')
        : '// ' + line
    );

    let newContent;

    if (selected.includes('\n')) {
      newContent = before + updatedLines.join('\n') + after;
    } else {
      const allLines = content.split('\n');
      const lineIndex = before.split('\n').length - 1;
      allLines[lineIndex] = updatedLines[0];
      newContent = allLines.join('\n');
    }

    undoStack.current.push(content);
    redoStack.current = [];
    setContent(newContent);

    requestAnimationFrame(() => {
      editor.selectionStart = start;
      editor.selectionEnd =
        start + updatedLines.join('\n').length;
    });

    return;
  }

  if (chordActive.current && modifier && key === 'c') {
    e.preventDefault();
    logEvent(e, 'Action: Chord Success');
    resetChord();
    return;
  }

  if (
    chordActive.current &&
    !['control', 'meta', 'shift', 'c'].includes(key)
  ) {
    resetChord();
  }

  if (modifier && key === 'k') {
    e.preventDefault();
    chordActive.current = true;
    chordTimer.current = setTimeout(resetChord, 2000);
    return;
  }

  if (modifier && key === 's') {
    e.preventDefault();
    logEvent(e, 'Action: Save');
    return;
  }

  if (modifier && key === 'z' && !e.shiftKey) {
    e.preventDefault();
    typingSessionActive.current = false;

    if (undoStack.current.length > 1) {
      redoStack.current.push(content);
      setContent(undoStack.current.pop());
    }

    logEvent(e, 'Action: Undo');
  }

  if (modifier && e.shiftKey && key === 'z') {
    e.preventDefault();
    typingSessionActive.current = false;

    if (redoStack.current.length) {
      undoStack.current.push(content);
      setContent(redoStack.current.pop());
    }

    logEvent(e, 'Action: Redo');
  }
};

editor.addEventListener('keydown', handleKeyDown);
editor.addEventListener('keyup', handleKeyUp);
editor.addEventListener('input', handleInput);
editor.addEventListener('compositionstart', handleCompositionStart);
editor.addEventListener('compositionupdate', handleCompositionUpdate);
editor.addEventListener('compositionend', handleCompositionEnd);

return () => {
  editor.removeEventListener('keydown', handleKeyDown);
  editor.removeEventListener('keyup', handleKeyUp);
  editor.removeEventListener('input', handleInput);
  editor.removeEventListener('compositionstart', handleCompositionStart);
  editor.removeEventListener('compositionupdate', handleCompositionUpdate);
  editor.removeEventListener('compositionend', handleCompositionEnd);
};

}, [content]);

return (
<>
  
  {/* ⭐ THEME TOGGLE — NOW OUTSIDE */}
  <button
    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    style={{
      position: 'absolute',
      top: 15,
      right: 20,
      zIndex: 9999
    }}
  >
    {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
  </button>

  <div
    data-test-id="editor-container"
    style={{ display: 'flex' }}
  >
    <textarea
      ref={editorRef}
      data-test-id="editor-input"
      value={content}
      autoFocus
      onChange={() => {}}
      role="textbox"
      aria-multiline="true"
      aria-label="Code Editor"
    />

    <div
      data-test-id="event-dashboard"
      role="region"
      aria-label="Event Debugging Dashboard"
    >
      <div
        ref={logListRef}
        data-test-id="event-log-list"
        aria-live="polite"
      />
    </div>
  </div>

</>
);
}

export default App;