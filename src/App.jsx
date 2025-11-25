import { useEffect, useMemo, useState } from 'react';
import './App.css';

const MAX_NOTE_LENGTH = 160;
const NOTES_STORAGE_KEY = 'notes-app:notes';
const THEME_STORAGE_KEY = 'notes-app:theme';

export default function App() {
  const [notes, setNotes] = useState(() => {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') {
      return 'light';
    }
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  });

  const remaining = MAX_NOTE_LENGTH - text.length;
  const isOverLimit = remaining < 0;

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.body.dataset.theme = theme;
  }, [theme]);

  const addNote = (event) => {
    event.preventDefault();

    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_NOTE_LENGTH) {
      return;
    }

    setNotes((prev) => [
      {
        id: crypto.randomUUID(),
        text: trimmed,
        createdAt: new Date().toISOString()
      },
      ...prev
    ]);
    setText('');
  };

  const removeNote = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const formattedNotes = useMemo(
    () =>
      notes.map((note) => ({
        ...note,
        createdAtFormatted: new Date(note.createdAt).toLocaleString('ru-RU')
      })),
    [notes]
  );

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return formattedNotes;
    }
    return formattedNotes.filter((note) => note.text.toLowerCase().includes(query));
  }, [formattedNotes, search]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className={`app app--${theme}`}>
      <header>
        <h1>Мои заметки</h1>
        <p>Добавляйте короткие идеи и удаляйте их, когда они не нужны.</p>
      </header>

      <section className="note-controls">
        <div className="search">
          <label htmlFor="note-search">Поиск заметок</label>
          <input
            id="note-search"
            type="search"
            placeholder="Начните печатать, чтобы найти заметку..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? '🌙 Тёмная тема' : '☀️ Светлая тема'}
        </button>
      </section>

      <section className="note-form">
        <form onSubmit={addNote}>
          <label htmlFor="note-text">Текст заметки</label>
          <textarea
            id="note-text"
            placeholder="Напишите что-нибудь короткое..."
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_NOTE_LENGTH + 40}
          />

          <div className="note-form__footer">
            <span className={isOverLimit ? 'counter counter--warn' : 'counter'}>
              Осталось символов: {Math.max(0, remaining)}
            </span>
            <button type="submit" disabled={!text.trim() || isOverLimit}>
              Добавить
            </button>
          </div>
        </form>
      </section>

      <section className="note-list">
        {filteredNotes.length === 0 ? (
          <p className="empty-state">Пока нет заметок — добавьте первую!</p>
        ) : (
          filteredNotes.map((note) => (
            <article key={note.id} className="note-card">
              <p className="note-card__text">{note.text}</p>
              <footer>
                <span>{note.createdAtFormatted}</span>
                <button type="button" onClick={() => removeNote(note.id)}>
                  Удалить
                </button>
              </footer>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

