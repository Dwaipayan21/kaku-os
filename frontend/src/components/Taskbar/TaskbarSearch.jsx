import { useState, useRef } from 'react';
import { PixelIcon } from '../icons/PixelIcons';
import './Taskbar.css';

/**
 * Recessed search input in the taskbar.
 * @param {{ onSearch?: (query: string) => void }} props
 */
export function TaskbarSearch({ onSearch }) {
  const [query, setQuery] = useState('');
  const [isExpandedMobile, setIsExpandedMobile] = useState(false);
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSearch?.(query);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setIsExpandedMobile(false);
      inputRef.current?.blur();
    }
  };

  const handleExpandClick = () => {
    setIsExpandedMobile(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  return (
    <div className={`taskbar-search recessed ${isExpandedMobile ? 'is-expanded' : ''}`}>
      <button
        type="button"
        className="taskbar-search-icon-btn"
        aria-label="Search KAKU OS"
        onClick={handleExpandClick}
        tabIndex={isExpandedMobile ? -1 : 0}
      >
        <PixelIcon name="search" size={14} />
      </button>
      <input
        ref={inputRef}
        type="search"
        className="taskbar-search-input"
        placeholder="Search KAKU OS..."
        aria-label="Search KAKU OS"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setIsExpandedMobile(false)}
      />
    </div>
  );
}
