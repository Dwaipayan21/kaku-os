import { useState, useEffect, useRef, useCallback } from 'react';
import { useClock } from '../../hooks/useClock';
import { PixelIcon } from '../icons/PixelIcons';
import { WifiPopup } from './WifiPopup';
import './Taskbar.css';
import './WifiPopup.css';

const STORAGE_ENABLED_KEY = 'kaku_wifi_enabled';
const STORAGE_NET_KEY = 'kaku_wifi_network';

const BASE_NETWORKS = [
  { id: 'neighbour-5g', name: 'Neighbour_5G', signal: 3, note: 'The obsession' },
  { id: 'redhair-baddie', name: 'Redhair_Baddie', signal: 4, note: 'Out of your league' },
  { id: 'mom-watching', name: 'Mom_Is_Watching', signal: 4, note: 'Always online' },
  { id: 'pay-bill', name: 'PayYourWiFiBill', signal: 1, note: 'Barely breathing' },
  { id: 'not-hacking', name: 'Definitely_Not_Hacking', signal: 2, note: 'Totally legit' },
  { id: 'kaku-net', name: 'KAKU_Network', signal: 3, note: 'Your actual Wi-Fi' },
];

const REACTIONS = {
  enabled: [
    'THE NEIGHBOUR IS ONLINE! I FEEL ALIVE!',
    "WE ARE CONNECTED AGAIN! DON'T LEAVE ME!",
  ],
  disabled: [
    'WHY WOULD YOU DO THIS TO ME?',
    'I JUST WANTED A CONNECTION...',
    "FINE. I'LL BE ALONE.",
  ],
  weak: [
    'THEIR ROUTER IS PULLING AWAY FROM ME.',
    'OUR RELATIONSHIP IS LOSING SIGNAL.',
    'I CAN FEEL THEM IGNORING ME.',
  ],
  disconnected: [
    'THEY CHANGED THEIR PASSWORD.',
    "IT'S OVER. THEY'VE BLOCKED ME.",
    'I HAVE NOTHING LEFT.',
  ],
  connecting: [
    'WAIT... ARE THEY ACCEPTING ME?',
    'PLEASE PLEASE PLEASE...',
    "DON'T GIVE ME FALSE HOPE.",
  ],
  refreshing: [
    'STOP STALKING THEIR NETWORK.',
    "LET ME CHECK IF THEY'RE ONLINE.",
    'I SEE THEM... I SEE THEM!',
  ],
};

function pick(list, seed) {
  return list[seed % list.length];
}

function loadEnabled() {
  try {
    const raw = localStorage.getItem(STORAGE_ENABLED_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

function loadNetworkId() {
  try {
    return localStorage.getItem(STORAGE_NET_KEY) || 'neighbour-5g';
  } catch {
    return 'neighbour-5g';
  }
}

export function SystemTray() {
  const { time, now } = useClock();
  const triggerRef = useRef(null);
  const connectTimerRef = useRef(null);
  const refreshTimerRef = useRef(null);
  const seedRef = useRef(0);

  const [isOpen, setIsOpen] = useState(false);
  const [enabled, setEnabled] = useState(loadEnabled);
  const [connectedId, setConnectedId] = useState(() => (loadEnabled() ? loadNetworkId() : null));
  const [connectingId, setConnectingId] = useState(null);
  const [networks, setNetworks] = useState(BASE_NETWORKS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mood, setMood] = useState(() => (loadEnabled() ? 'happy' : 'off'));
  const [reaction, setReaction] = useState(() =>
    loadEnabled()
      ? REACTIONS.enabled[0]
      : REACTIONS.disabled[0]
  );

  const nextLine = useCallback((list) => {
    seedRef.current += 1;
    return pick(list, seedRef.current);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, String(enabled));
      if (connectedId) {
        localStorage.setItem(STORAGE_NET_KEY, connectedId);
      }
    } catch {
      // Ignore storage errors
    }
  }, [enabled, connectedId]);

  useEffect(() => () => {
    window.clearTimeout(connectTimerRef.current);
    window.clearTimeout(refreshTimerRef.current);
  }, []);

  const handleClose = useCallback(() => setIsOpen(false), []);

  const handleToggleWifi = () => {
    window.clearTimeout(connectTimerRef.current);
    setConnectingId(null);

    if (enabled) {
      setEnabled(false);
      setMood('off');
      setReaction(nextLine(REACTIONS.disabled));
    } else {
      const targetId = connectedId || loadNetworkId();
      setEnabled(true);
      setConnectedId(targetId);
      const net = networks.find((n) => n.id === targetId);
      if (net && net.signal <= 2) {
        setMood('weak');
        setReaction(nextLine(REACTIONS.weak));
      } else {
        setMood('happy');
        setReaction(nextLine(REACTIONS.enabled));
      }
    }
  };

  const handleSelectNetwork = (net) => {
    if (!enabled || net.id === connectingId) return;
    if (net.id === connectedId) {
      if (net.signal <= 2) {
        setMood('weak');
        setReaction(nextLine(REACTIONS.weak));
      } else {
        setMood('happy');
        setReaction(nextLine(REACTIONS.enabled));
      }
      return;
    }

    window.clearTimeout(connectTimerRef.current);
    setConnectingId(net.id);
    setMood('connecting');
    setReaction(nextLine(REACTIONS.connecting));

    connectTimerRef.current = window.setTimeout(() => {
      setConnectingId(null);
      setConnectedId(net.id);
      if (net.signal <= 2) {
        setMood('weak');
        setReaction(nextLine(REACTIONS.weak));
      } else {
        setMood('happy');
        setReaction(nextLine(REACTIONS.enabled));
      }
    }, 650);
  };

  const handleDisconnect = () => {
    window.clearTimeout(connectTimerRef.current);
    setConnectingId(null);
    setConnectedId(null);
    setMood('heartbroken');
    setReaction(nextLine(REACTIONS.disconnected));
  };

  const handleRefresh = () => {
    if (!enabled || isRefreshing) return;
    window.clearTimeout(refreshTimerRef.current);
    setIsRefreshing(true);
    setMood('stalking');
    setReaction(nextLine(REACTIONS.refreshing));

    refreshTimerRef.current = window.setTimeout(() => {
      setNetworks((prev) =>
        prev.map((net) => {
          if (net.id === 'neighbour-5g') {
            const nextSig = Math.random() < 0.45 ? 2 : Math.random() < 0.75 ? 3 : 4;
            return { ...net, signal: nextSig };
          }
          if (net.id === 'pay-bill') return { ...net, signal: 1 };
          return net;
        })
      );
      setIsRefreshing(false);
      setMood((prev) => (prev === 'stalking' ? (connectedId ? 'happy' : 'heartbroken') : prev));
    }, 550);
  };

  const fullDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const statusText = !enabled
    ? 'Wi-Fi Off'
    : connectingId
      ? 'Connecting…'
      : connectedId
        ? 'Connected'
        : 'Disconnected';

  return (
    <>
      {isOpen ? (
        <WifiPopup
          enabled={enabled}
          connectedId={connectedId}
          connectingId={connectingId}
          networks={networks}
          statusText={statusText}
          mood={mood}
          reaction={reaction}
          isRefreshing={isRefreshing}
          onToggleWifi={handleToggleWifi}
          onSelectNetwork={handleSelectNetwork}
          onDisconnect={handleDisconnect}
          onRefresh={handleRefresh}
          onClose={handleClose}
          triggerRef={triggerRef}
        />
      ) : null}

      <div className="system-tray recessed">
        <div className="system-tray-icons" aria-hidden="true">
          <PixelIcon name="speaker" size={16} />
          <PixelIcon name="drive" size={16} />
        </div>
        <button
          ref={triggerRef}
          type="button"
          className={`wifi-tray-btn ${isOpen ? 'is-open' : ''} ${!enabled ? 'is-off' : ''}`}
          aria-label="Emotionally Connected Wi-Fi"
          aria-expanded={isOpen}
          title={statusText}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <PixelIcon name="wifi" size={16} />
        </button>
        <span className="system-tray-clock" title={fullDate} aria-label="System Tray Clock">
          {time}
        </span>
      </div>
    </>
  );
}
