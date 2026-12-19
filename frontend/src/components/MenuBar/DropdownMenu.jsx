import './MenuBar.css';

export function DropdownMenu({ items, position, onSelect }) {
  return (
    <div
      className="menubar-dropdown"
      style={{ left: `${position.left}px` }}
      role="menu"
    >
      {items.map((item, idx) => {
        if (item.type === 'separator') {
          return <div key={`sep-${idx}`} className="dropdown-separator" role="separator" />;
        }

        return (
          <button
            key={item.label}
            type="button"
            className="dropdown-item"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => {
              if (!item.disabled) {
                onSelect(item);
              }
            }}
          >
            <span>{item.label}</span>
            {item.shortcut ? (
              <span className="dropdown-shortcut">{item.shortcut}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
