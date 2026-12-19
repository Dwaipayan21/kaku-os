import { useEffect, useRef } from 'react';
import { PixelIcon } from '../icons/PixelIcons';
import './WifiPopup.css';

function SignalBars({ strength, active = true }) {
  return (
    <span className="wifi-bars" aria-label={`Signal strength ${strength} of 4`}>
      {[1, 2, 3, 4].map((level) => (
        <span
          key={level}
          className={`wifi-bar wifi-bar--${level} ${
            active && level <= strength ? 'is-on' : ''
          }`}
        />
      ))}
    </span>
  );
}

export function WifiPopup({
  enabled,
  connectedId,
  connectingId,
  networks,
  statusText,
  mood,
  reaction,
  isRefreshing,
  onToggleWifi,
  onSelectNetwork,
  onDisconnect,
  onRefresh,
  onClose,
  triggerRef,
}) {
  const popupRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (
        popupRef.current?.contains(e.target) ||
        triggerRef?.current?.contains(e.target)
      ) {
        return;
      }
      onClose();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        triggerRef?.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, triggerRef]);

  const currentNetwork = networks.find((n) => n.id === connectedId) || null;
  const activeSignal = enabled && currentNetwork ? currentNetwork.signal : 0;

  const face =
    mood === 'happy'
      ? '♥‿♥'
      : mood === 'connecting'
        ? 'o_O'
        : mood === 'weak'
          ? '._.'
          : mood === 'heartbroken'
            ? ';_;'
            : mood === 'stalking'
              ? 'ಠ_ಠ'
              : 'x_x';

  return (
    <div
      ref={popupRef}
      className="wifi-popup retro-window"
      role="dialog"
      aria-label="Emotionally Connected Wi-Fi"
    >
      {/* Header */}
      <div className="wifi-popup-header">
        <span className="wifi-popup-title">Emotionally Connected Wi-Fi</span>
        <button
          type="button"
          className={`wifi-toggle-btn raised ${enabled ? 'is-on' : ''}`}
          aria-pressed={enabled}
          onClick={onToggleWifi}
        >
          {enabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Mascot & emotional status */}
      <div className={`wifi-mascot-panel wifi-mascot-panel--${mood} recessed`}>
        <div className={`wifi-mascot-icon wifi-mascot-icon--${mood}`}>
          <PixelIcon name="wifi" size={38} />
          <span className="wifi-mascot-face" aria-hidden="true">
            {face}
          </span>
        </div>
        <div className="wifi-mascot-text">
          <div className="wifi-status-line">
            <span className="wifi-status-label">{statusText}</span>
            <SignalBars strength={activeSignal} active={enabled && Boolean(currentNetwork)} />
          </div>
          <div className="wifi-reaction" role="status" aria-live="polite">
            {reaction}
          </div>
        </div>
      </div>

      {/* Current connection info */}
      <div className="wifi-current-row">
        <span className="wifi-current-name">
          {enabled
            ? currentNetwork
              ? `Connected: ${currentNetwork.name}`
              : 'No network selected'
            : 'Wi-Fi is turned off'}
        </span>
        {enabled && currentNetwork ? (
          <button
            type="button"
            className="wifi-mini-btn raised"
            onClick={onDisconnect}
          >
            Disconnect
          </button>
        ) : null}
      </div>

      {/* Network list */}
      <div className="wifi-networks-head">
        <span>Available Networks</span>
        <button
          type="button"
          className="wifi-mini-btn raised"
          onClick={onRefresh}
          disabled={!enabled || isRefreshing}
        >
          {isRefreshing ? 'Scanning…' : 'Refresh'}
        </button>
      </div>

      <div className="wifi-network-list recessed">
        {!enabled ? (
          <div className="wifi-empty">
            Turn Wi-Fi ON to resume obsessing over the neighbour.
          </div>
        ) : (
          networks.map((net) => {
            const isConnected = net.id === connectedId;
            const isConnecting = net.id === connectingId;
            return (
              <button
                key={net.id}
                type="button"
                className={`wifi-net-item ${isConnected ? 'is-connected' : ''} ${
                  isConnecting ? 'is-connecting' : ''
                }`}
                onClick={() => onSelectNetwork(net)}
                disabled={isConnecting}
              >
                <div className="wifi-net-info">
                  <span className="wifi-net-name">{net.name}</span>
                  <span className="wifi-net-sub">
                    {isConnecting
                      ? 'Connecting…'
                      : isConnected
                        ? 'Connected'
                        : net.note}
                  </span>
                </div>
                <SignalBars strength={net.signal} active />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
