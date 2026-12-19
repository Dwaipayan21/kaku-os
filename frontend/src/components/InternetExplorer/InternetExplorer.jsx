import { useCallback, useRef, useState } from 'react';
import { HomeTab } from './tabs/HomeTab';
import { MaliciousTab } from './tabs/MaliciousTab';
import { NewsTab } from './tabs/NewsTab';
import { NewTabPage } from './tabs/NewTabPage';
import './InternetExplorer.css';

const TAB_TYPES = {
  newtab: {
    title: 'New Tab',
    url: 'http://retroos.local/newtab',
    Component: NewTabPage,
  },
  news: {
    title: 'KakuMart',
    url: 'http://www.kakumart.com/',
    Component: NewsTab,
  },
  home: {
    title: 'Snake',
    url: 'http://home.kaku/snake',
    Component: HomeTab,
  },
  malicious: {
    title: 'FREE PRIZE!!!',
    url: 'http://fr33-pr1zes.biz/claim.exe',
    Component: MaliciousTab,
    suspicious: true,
  },
};

const BOOKMARKS = [
  { label: 'KakuMart', type: 'news' },
  { label: 'Snake', type: 'home' },
];

export function InternetExplorer({ isActive = true }) {
  const [tabs, setTabs] = useState(() => [
    {
      id: 'tab-1',
      type: 'newtab',
      title: TAB_TYPES.newtab.title,
      url: TAB_TYPES.newtab.url,
      reloadKey: 0,
    },
  ]);
  const [activeId, setActiveId] = useState('tab-1');
  const nextTabId = useRef(2);
  const active = tabs.find((tab) => tab.id === activeId);

  const addTab = (type) => {
    const config = TAB_TYPES[type];
    if (!config || tabs.length >= 8) return;

    const tab = {
      id: `tab-${nextTabId.current}`,
      type,
      title: config.title,
      url: config.url,
      reloadKey: 0,
    };
    nextTabId.current += 1;
    setTabs((current) => [...current, tab]);
    setActiveId(tab.id);
  };

  const closeTab = (id) => {
    if (tabs.length <= 1) return;

    const index = tabs.findIndex((tab) => tab.id === id);
    const remaining = tabs.filter((tab) => tab.id !== id);
    if (activeId === id) {
      setActiveId(remaining[Math.max(0, index - 1)].id);
    }
    setTabs(remaining);
  };

  const reloadActiveTab = () => {
    setTabs((current) =>
      current.map((tab) =>
        tab.id === activeId ? { ...tab, reloadKey: tab.reloadKey + 1 } : tab
      )
    );
  };

  const makeActiveNewTab = () => {
    setTabs((current) =>
      current.map((tab) =>
        tab.id === activeId
          ? {
              ...tab,
              type: 'newtab',
              title: TAB_TYPES.newtab.title,
              url: TAB_TYPES.newtab.url,
              reloadKey: tab.reloadKey + 1,
            }
          : tab
      )
    );
  };

  const updateTabUrl = useCallback((id, nextUrl) => {
    setTabs((current) => {
      const target = current.find((t) => t.id === id);
      if (!target || target.url === nextUrl) return current;
      return current.map((tab) => (tab.id === id ? { ...tab, url: nextUrl } : tab));
    });
  }, []);

  return (
    <div className="ie">
      <div className="ie-tabs" role="tablist" aria-label="Browser tabs">
        <div className="ie-tab-list">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={[
                'ie-tab',
                tab.id === activeId ? 'is-active' : '',
                TAB_TYPES[tab.type].suspicious ? 'is-sus' : '',
              ].filter(Boolean).join(' ')}
            >
              <button
                type="button"
                role="tab"
                className="ie-tab-select"
                aria-selected={tab.id === activeId}
                aria-controls={`ie-page-${tab.id}`}
                onClick={() => setActiveId(tab.id)}
              >
                <span className="ie-tab-title">
                  {TAB_TYPES[tab.type].suspicious ? '⚠ ' : ''}{tab.title}
                </span>
              </button>
              <button
                type="button"
                className="ie-tab-close"
                aria-label={`Close ${tab.title} tab`}
                title={`Close ${tab.title} tab`}
                disabled={tabs.length === 1}
                onClick={() => closeTab(tab.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="ie-tab-add"
          aria-label="New tab"
          title="New tab"
          disabled={tabs.length >= 8}
          onClick={() => addTab('newtab')}
        >
          +
        </button>
      </div>

      <div className="ie-toolbar">
        <button type="button" className="ie-btn" disabled title="Back">◄</button>
        <button type="button" className="ie-btn" disabled title="Forward">►</button>
        <button type="button" className="ie-btn" onClick={reloadActiveTab} title="Reload">↻</button>
        <button type="button" className="ie-btn" onClick={makeActiveNewTab} title="Home">⌂</button>
        <div className="ie-address">
          <span className="ie-lock">i</span>
          <input readOnly value={active.url} aria-label="Address" />
        </div>
      </div>

      <div className="ie-bookmarks">
        {BOOKMARKS.map((bookmark) => (
          <button
            key={bookmark.type}
            type="button"
            className="ie-bookmark"
            onClick={() => addTab(bookmark.type)}
          >
            ▪ {bookmark.label}
          </button>
        ))}
      </div>

      <div className="ie-page">
        {tabs.map((tab) => {
          const Page = TAB_TYPES[tab.type].Component;
          return (
            <div
              key={tab.id}
              id={`ie-page-${tab.id}`}
              className="ie-tab-page"
              role="tabpanel"
              hidden={tab.id !== activeId}
            >
              <Page
                key={`${tab.id}-${tab.reloadKey}`}
                onOpen={addTab}
                tabId={tab.id}
                isVisible={tab.id === activeId}
                isWindowActive={Boolean(isActive)}
                onUrlChange={updateTabUrl}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
