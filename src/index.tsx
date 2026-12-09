import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import MonacoEditor from '@monaco-editor/react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import 'tailwindcss/tailwind.css';

interface Note {
  id: number;
  content: string;
}

declare global {
  interface Window {
    electronAPI: {
      getNotes: () => Promise<Note[]>;
      addNote: (content: string) => Promise<void>;
    };
  }
}

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [editorValue, setEditorValue] = useState('Hola, escribiendo aquí...');

  useEffect(() => {
    const loadNotes = async () => {
      const data = await window.electronAPI.getNotes();
      setNotes(data);
    };
    loadNotes();
  }, []);

  const handleAddNote = async () => {
    await window.electronAPI.addNote(editorValue);
    const data = await window.electronAPI.getNotes();
    setNotes(data);
  };

  // Terminal setup
  useEffect(() => => {
    const term = new Terminal();
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(document.getElementById('terminal') as HTMLElement);
    fitAddon.fit();
    term.writeln('Bienvenido al terminal integrado!');
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4">
        <h1 className="text-2xl font-bold">Mi App de Escritorio</h1>
      </header>
      
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Monaco Editor */}
        <div className="flex-1 p-4 border-r border-gray-200">
          <h2 className="text-lg font-semibold mb-2">Editor de Código</h2>
          <MonacoEditor
            height="200px"
            defaultLanguage="typescript"
            defaultValue={editorValue}
            onChange={(value) => setEditorValue(value || '')}
          />
          <button 
            onClick={handleAddNote}
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Guardar como Nota
          </button>
        </div>

        {/* Terminal */}
        <div className="flex-1 p-4">
          <h2 className="text-lg font-semibold mb-2">Terminal Integrado</h2>
          <div id="terminal" className="h-60 border rounded"></div>
        </div>
      </div>

      {/* Notes List */}
      <aside className="p-4 bg-gray-100 border-t">
        <h2 className="text-lg font-semibold">Notas Guardadas</h2>
        <ul className="mt-2 space-y-2">
          {notes.map((note) => (
            <li key={note.id} className="p-2 bg-white rounded shadow">
              {note.content}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
