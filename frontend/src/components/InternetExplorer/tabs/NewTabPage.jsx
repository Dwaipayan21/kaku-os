import { useState } from 'react';

const LOGO_COLORS = ['#0000a8', '#a80000', '#a8a800', '#00a800'];

const SHORTCUTS = [
  { label: 'KakuMart', mark: 'K', type: 'news', className: 'is-news' },
  { label: 'Snake', mark: 'S', type: 'home', className: 'is-home' },
  { label: 'Free Prize', mark: '!', type: 'malicious', className: 'is-prize' },
];

export function NewTabPage({ onOpen }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');

  const onSearch = (event) => {
    event.preventDefault();
    const searchTerm = query.trim();
    setResult(
      searchTerm
        ? `Searching 1,024 pages for "${searchTerm}"... 0 results found.`
        : ''
    );
  };

  return (
    <div className="ie-home">
      <h1 className="ie-logo" aria-label="HOJOBOROLO">
        {Array.from('HOJOBOROLO', (letter, index) => (
          <span key={index} style={{ color: LOGO_COLORS[index % LOGO_COLORS.length] }}>
            {letter}
          </span>
        ))}
      </h1>

      <form className="ie-search" onSubmit={onSearch}>
        <span className="ie-search-plus">+</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ask HOJOBOROLO"
          aria-label="Ask HOJOBOROLO"
        />
        <button type="submit" className="ie-search-btn">Search</button>
      </form>

      <div className="ie-chips">
        <button type="button" className="ie-chip">Create images</button>
        <button type="button" className="ie-chip">Ask about files</button>
        <button type="button" className="ie-chip">Brainstorm</button>
      </div>

      {result ? <p className="ie-result">{result}</p> : null}

      <div className="ie-shortcuts">
        {SHORTCUTS.map((shortcut) => (
          <button
            key={shortcut.type}
            type="button"
            className="ie-shortcut"
            onClick={() => onOpen(shortcut.type)}
          >
            <span className={`ie-shortcut-icon ${shortcut.className}`}>
              {shortcut.mark}
            </span>
            <span className="ie-shortcut-label">{shortcut.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
