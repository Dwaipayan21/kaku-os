import { useState, useEffect, useCallback, useRef } from 'react';
import { useClock } from '../hooks/useClock';
import './AngryClockApp.css';

const ALARM_STORAGE_KEY = 'kaku_angry_clock_alarms';

const MESSAGES = {
  opening: [
    'FINALLY! Someone remembered deadlines exist.',
    'Oh look who showed up. Right after wasting an hour.',
    'TIME IS PASSING. JUST IN CASE YOU MISSED IT.',
  ],
  idle: [
    'TIME IS PASSING. JUST SO YOU KNOW.',
    "STOP STARING AT ME. I'M WORKING.",
    'TICK. TOCK. YOUR DEADLINE IS CLOSER.',
    'Every second you stare at me is a second your syllabus wins.',
  ],
  switchTab: [
    'MAKE UP YOUR MIND!',
    'Clicking tabs is not productivity, legend.',
    'Oh sure, explore everything EXCEPT your work.',
  ],
  switchView: [
    'STILL PICKING A VIEW? FINE.',
    'Analog, digital — either way, you are LATE.',
    'The font changes. Your deadline does not.',
  ],
  alarmAdd: [
    'OH GREAT. MORE RESPONSIBILITY.',
    'Setting an alarm you will snooze 7 times. Brave.',
    'Alarm added. Snooze regret scheduled.',
  ],
  alarmToggleOn: [
    'ANOTHER ALARM? SERIOUSLY?',
    'Fine. I will scream at you when the time comes.',
  ],
  alarmToggleOff: [
    'FINE. SLEEP FOREVER THEN.',
    'Bold move. Hope your professor is forgiving.',
  ],
  alarmDelete: [
    'ONE LESS THING TO SCREAM ABOUT.',
    'Deleting alarms will not delete tomorrow.',
  ],
  alarmDismiss: [
    'YOU COULD HAVE WOKEN UP EARLIER.',
    'You silenced me, not your responsibilities.',
    'Dismissed. Now actually get out of bed.',
  ],
  alarmRing: [
    'GET UP! YOUR BED IS NOT GOING TO BUILD YOUR CAREER.',
    'WAKE UP, LEGEND. YOUR DREAMS ARE GETTING BORED.',
    'RISE AND SHINE! MOSTLY RISE. THE SHINE IS OPTIONAL.',
    'I HAVE BEEN SCREAMING. YOUR NEIGHBOURS ARE NOW AWAKE TOO.',
  ],
  timerStart: [
    'STARTING. YOU BETTER NOT TURN THIS INTO FIVE HOURS.',
    'Starting your countdown to disappointment.',
    "Let's see if you can finish ONE thing on time.",
    'Timer started. Your excuses have also started.',
  ],
  timerPause: [
    "PAUSING? THE DEADLINE ISN'T PAUSING, GENIUS.",
    'Ah yes. Productivity has left the building.',
    'Taking a break from doing nothing. Inspirational.',
  ],
  timerReset: [
    'Again?! At this point, even your timer needs therapy.',
    'RESETTING YOUR LIFE WOULD BE MORE USEFUL.',
    'New attempt. Same questionable discipline.',
  ],
  timerDone: [
    "TIME'S UP! I TOLD YOU!",
    'CONGRATULATIONS. YOU RAN OUT OF TIME. AGAIN.',
    'BEEP BEEP! EXCUSES EXPIRED!',
  ],
  stopwatchStart: [
    'Look at you. Measuring the time you spend doing absolutely nothing.',
    'Starting stopwatch. Let the procrastination begin.',
    'This is the closest you have come to running.',
  ],
  stopwatchLong: [
    'ARE WE RUNNING A MARATHON OR WHAT?',
    'Congratulations. You have wasted another thirty seconds.',
    'Even my second hand is tired of you.',
  ],
  stopwatchReset: [
    'ALL THAT RUNNING FOR NOTHING.',
    'Erasing the evidence of your wasted time.',
  ],
  rare: [
    'You can close me. You cannot close your deadlines.',
    'Time will remember this betrayal.',
    'I am just hands and anger. Mostly anger.',
  ],
};

function pickAngryLine(pool, recentRef) {
  if (!Array.isArray(pool)) return pool;
  if (pool.length === 1) return pool[0];
  const recent = recentRef.current;
  const candidates = pool.filter((line) => !recent.includes(line));
  const source = candidates.length > 0 ? candidates : pool;
  const line = source[Math.floor(Math.random() * source.length)];
  recentRef.current = [...recent.slice(-5), line];
  return line;
}

const TABS = [
  { id: 'clock', label: 'Clock' },
  { id: 'alarms', label: 'Alarms' },
  { id: 'timer', label: 'Timer' },
  { id: 'stopwatch', label: 'Stopwatch' },
];

const VIEW_MODES = [
  { id: 'both', label: 'Both' },
  { id: 'digital', label: 'Digital' },
  { id: 'analog', label: 'Analog' },
];

function loadAlarms() {
  try {
    const raw = localStorage.getItem(ALARM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAlarms(alarms) {
  try {
    localStorage.setItem(ALARM_STORAGE_KEY, JSON.stringify(alarms));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return { dateStamp: `${y}-${m}-${d}`, hhmm: `${hh}:${mm}` };
}

function formatDigitalParts(date, use24Hour, showSeconds) {
  const rawHours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  let period = '';
  let displayHours = rawHours;

  if (!use24Hour) {
    period = rawHours >= 12 ? 'PM' : 'AM';
    displayHours = rawHours % 12 || 12;
  }

  const hh = String(displayHours).padStart(2, '0');
  const timeText = showSeconds ? `${hh}:${minutes}:${seconds}` : `${hh}:${minutes}`;
  return { timeText, period };
}

function formatStopwatch(ms) {
  const totalCs = Math.max(0, Math.floor(ms / 10));
  const cs = String(totalCs % 100).padStart(2, '0');
  const totalSec = Math.floor(totalCs / 100);
  const sec = String(totalSec % 60).padStart(2, '0');
  const min = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
  const hrs = Math.floor(totalSec / 3600);
  return hrs > 0 ? `${hrs}:${min}:${sec}.${cs}` : `${min}:${sec}.${cs}`;
}

function formatTimer(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const sec = String(totalSec % 60).padStart(2, '0');
  const min = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
  const hrs = Math.floor(totalSec / 3600);
  return hrs > 0 ? `${hrs}:${min}:${sec}` : `${min}:${sec}`;
}

function AnalogFace({ now, showSeconds, isRinging }) {
  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12;

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = hours * 30 + minutes * 0.5;

  const markers = Array.from({ length: 12 }, (_, idx) => {
    const angle = idx * 30;
    const isMajor = idx % 3 === 0;
    return (
      <line
        key={idx}
        x1="50"
        y1={isMajor ? '7' : '9'}
        x2="50"
        y2={isMajor ? '15' : '13'}
        stroke={isMajor ? '#3d1510' : '#8a3d29'}
        strokeWidth={isMajor ? '3' : '1.5'}
        transform={`rotate(${angle} 50 50)`}
      />
    );
  });

  return (
    <div className={`angry-analog-wrap ${isRinging ? 'is-shaking' : ''}`}>
      <svg
        className="angry-analog-svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Analog clock showing ${now.toLocaleTimeString()}`}
      >
        <circle cx="50" cy="50" r="46" fill="#fbe8d3" stroke="#3d1510" strokeWidth="4" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="#cf6035" strokeWidth="1.5" />

        {markers}

        {/* Angry pixel eyes & brows */}
        <line x1="30" y1="30" x2="43" y2="35" stroke="#3d1510" strokeWidth="3" />
        <line x1="70" y1="30" x2="57" y2="35" stroke="#3d1510" strokeWidth="3" />
        <rect x="35" y="36" width="5" height="5" fill="#3d1510" />
        <rect x="60" y="36" width="5" height="5" fill="#3d1510" />

        {/* Hour hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="27"
          stroke="#2d0f0b"
          strokeWidth="4"
          strokeLinecap="square"
          transform={`rotate(${hourAngle} 50 50)`}
        />

        {/* Minute hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="18"
          stroke="#8a2c1c"
          strokeWidth="2.8"
          strokeLinecap="square"
          transform={`rotate(${minuteAngle} 50 50)`}
        />

        {/* Second hand */}
        {showSeconds ? (
          <line
            x1="50"
            y1="58"
            x2="50"
            y2="14"
            stroke="#e04626"
            strokeWidth="1.5"
            transform={`rotate(${secondAngle} 50 50)`}
          />
        ) : null}

        <rect x="47" y="47" width="6" height="6" fill="#3d1510" />
      </svg>
    </div>
  );
}

export function AngryClockApp() {
  const { now } = useClock();

  const [activeTab, setActiveTab] = useState('clock');
  const [use24Hour, setUse24Hour] = useState(false);
  const [showSeconds, setShowSeconds] = useState(true);
  const [viewMode, setViewMode] = useState('both');

  // Personality
  const [mood, setMood] = useState('annoyed');
  const [message, setMessage] = useState(MESSAGES.opening[0]);
  const [msgKey, setMsgKey] = useState(0);
  const recentRef = useRef([MESSAGES.opening[0]]);

  // Alarms
  const [alarms, setAlarms] = useState(loadAlarms);
  const [alarmTime, setAlarmTime] = useState('08:00');
  const [alarmLabel, setAlarmLabel] = useState('');
  const [ringingAlarm, setRingingAlarm] = useState(null);
  const triggeredKeysRef = useRef(new Set());

  // Timer (timestamp-based so tab switching / throttling stays accurate)
  const [timerMinInput, setTimerMinInput] = useState('1');
  const [timerSecInput, setTimerSecInput] = useState('0');
  const [timerRemainingMs, setTimerRemainingMs] = useState(60_000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const timerEndRef = useRef(null);

  // Stopwatch (timestamp-based)
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const swStartRef = useRef(null);
  const swAccumulatedRef = useRef(0);
  const swWarnedRef = useRef(false);

  const say = useCallback((pool, nextMood = 'annoyed') => {
    const line = Math.random() < 0.08 ? pickAngryLine(MESSAGES.rare, recentRef) : pickAngryLine(pool, recentRef);
    setMessage(line);
    setMood(nextMood);
    setMsgKey((k) => k + 1);
  }, []);

  // Persist alarms
  useEffect(() => {
    saveAlarms(alarms);
  }, [alarms]);

  // Occasional idle personality line (every 22 seconds, never every second)
  useEffect(() => {
    const id = setInterval(() => {
      if (ringingAlarm || timerFinished) return;
      setMessage(pickAngryLine(MESSAGES.idle, recentRef));
      setMood((prev) => (prev === 'annoyed' ? 'furious' : 'annoyed'));
      setMsgKey((k) => k + 1);
    }, 22000);
    return () => clearInterval(id);
  }, [ringingAlarm, timerFinished]);

  // Check alarms against local clock (at most once per alarm per minute)
  useEffect(() => {
    const { dateStamp, hhmm } = formatDateKey(now);
    const matching = alarms.find(
      (alarm) =>
        alarm.enabled &&
        alarm.time === hhmm &&
        !triggeredKeysRef.current.has(`${alarm.id}|${dateStamp}-${hhmm}`)
    );

    if (matching) {
      triggeredKeysRef.current.add(`${matching.id}|${dateStamp}-${hhmm}`);
      setRingingAlarm(matching);
      say(MESSAGES.alarmRing, 'furious');
    }
  }, [now, alarms, say]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return undefined;

    const id = setInterval(() => {
      const remaining = Math.max(0, timerEndRef.current - Date.now());
      setTimerRemainingMs(remaining);
      if (remaining === 0) {
        setTimerRunning(false);
        setTimerFinished(true);
        timerEndRef.current = null;
        say(MESSAGES.timerDone, 'furious');
      }
    }, 100);

    return () => clearInterval(id);
  }, [timerRunning, say]);

  // Stopwatch tick
  useEffect(() => {
    if (!swRunning) return undefined;

    const id = setInterval(() => {
      const elapsed = swAccumulatedRef.current + (Date.now() - swStartRef.current);
      setSwElapsedMs(elapsed);
      if (!swWarnedRef.current && elapsed >= 30_000) {
        swWarnedRef.current = true;
        say(MESSAGES.stopwatchLong, 'furious');
      }
    }, 50);

    return () => clearInterval(id);
  }, [swRunning, say]);

  // Tab & view handlers
  const handleTabChange = (tabId) => {
    if (tabId === activeTab) return;
    setActiveTab(tabId);
    say(MESSAGES.switchTab, 'annoyed');
  };

  const handleViewChange = (mode) => {
    if (mode === viewMode) return;
    setViewMode(mode);
    say(MESSAGES.switchView, 'annoyed');
  };

  // Alarm handlers
  const handleAddAlarm = (e) => {
    e.preventDefault();
    if (!alarmTime) return;
    const newAlarm = {
      id: `alarm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: alarmTime,
      label: alarmLabel.trim() || 'Wake up',
      enabled: true,
    };
    setAlarms((prev) => [...prev, newAlarm].sort((a, b) => a.time.localeCompare(b.time)));
    setAlarmLabel('');
    say(MESSAGES.alarmAdd, 'annoyed');
  };

  const handleToggleAlarm = (id) => {
    setAlarms((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextEnabled = !a.enabled;
        say(nextEnabled ? MESSAGES.alarmToggleOn : MESSAGES.alarmToggleOff, 'annoyed');
        return { ...a, enabled: nextEnabled };
      })
    );
  };

  const handleDeleteAlarm = (id) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
    if (ringingAlarm?.id === id) setRingingAlarm(null);
    say(MESSAGES.alarmDelete, 'annoyed');
  };

  const handleDismissAlarm = () => {
    setRingingAlarm(null);
    say(MESSAGES.alarmDismiss, 'annoyed');
  };

  // Timer handlers
  const getInputDurationMs = useCallback(() => {
    const mins = Math.max(0, Math.min(999, parseInt(timerMinInput, 10) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(timerSecInput, 10) || 0));
    return (mins * 60 + secs) * 1000;
  }, [timerMinInput, timerSecInput]);

  const handleTimerPreset = (mins, secs) => {
    setTimerRunning(false);
    setTimerFinished(false);
    timerEndRef.current = null;
    setTimerMinInput(String(mins));
    setTimerSecInput(String(secs));
    setTimerRemainingMs((mins * 60 + secs) * 1000);
  };

  const handleTimerStartPause = () => {
    setTimerFinished(false);
    if (timerRunning) {
      const remaining = Math.max(0, timerEndRef.current - Date.now());
      setTimerRemainingMs(remaining);
      setTimerRunning(false);
      timerEndRef.current = null;
      say(MESSAGES.timerPause, 'annoyed');
      return;
    }

    const duration = timerRemainingMs > 0 ? timerRemainingMs : getInputDurationMs();
    if (duration <= 0) return;
    setTimerRemainingMs(duration);
    timerEndRef.current = Date.now() + duration;
    setTimerRunning(true);
    say(MESSAGES.timerStart, 'annoyed');
  };

  const handleTimerReset = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    timerEndRef.current = null;
    setTimerRemainingMs(getInputDurationMs());
    say(MESSAGES.timerReset, 'annoyed');
  };

  // Stopwatch handlers
  const handleSwStartPause = () => {
    if (swRunning) {
      swAccumulatedRef.current += Date.now() - swStartRef.current;
      swStartRef.current = null;
      setSwElapsedMs(swAccumulatedRef.current);
      setSwRunning(false);
      say(MESSAGES.timerPause, 'annoyed');
      return;
    }

    swStartRef.current = Date.now();
    setSwRunning(true);
    say(MESSAGES.stopwatchStart, 'annoyed');
  };

  const handleSwReset = () => {
    setSwRunning(false);
    swStartRef.current = null;
    swAccumulatedRef.current = 0;
    swWarnedRef.current = false;
    setSwElapsedMs(0);
    say(MESSAGES.stopwatchReset, 'annoyed');
  };

  const { timeText, period } = formatDigitalParts(now, use24Hour, showSeconds);
  const fullDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const moodFace = mood === 'furious' ? '>:(' : 'ಠ_ಠ';
  const showAlert = Boolean(ringingAlarm || timerFinished);
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const logoSrc = `${normalizedBase}icons/angry-clock.png`;

  return (
    <div className="angry-clock" aria-label="Angry Clock">
      {/* Header / Personality bar */}
      <div className="angry-clock-header">
        <div className="angry-clock-badge" aria-hidden="true" title={moodFace}>
          <img
            src={logoSrc}
            alt=""
            className={`angry-clock-logo ${showAlert ? 'is-shaking' : ''}`}
            draggable="false"
          />
        </div>
        <div key={msgKey} className="angry-clock-mood" role="status" aria-live="polite">
          {message}
        </div>
      </div>

      {/* Active alert banner */}
      {ringingAlarm ? (
        <div className="angry-alert" role="alert">
          <span className="angry-alert-text">
            ALARM {ringingAlarm.time} — {ringingAlarm.label}
          </span>
          <button
            type="button"
            className="angry-btn angry-btn--danger"
            onClick={handleDismissAlarm}
          >
            Dismiss
          </button>
        </div>
      ) : timerFinished ? (
        <div className="angry-alert" role="alert">
          <span className="angry-alert-text">TIMER COMPLETE — TIME&apos;S UP!</span>
          <button
            type="button"
            className="angry-btn angry-btn--danger"
            onClick={() => setTimerFinished(false)}
          >
            OK
          </button>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="angry-tabs" role="tablist" aria-label="Angry Clock views">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const dot =
            (tab.id === 'timer' && timerRunning) ||
            (tab.id === 'stopwatch' && swRunning) ||
            (tab.id === 'alarms' && alarms.some((a) => a.enabled));
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`angry-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
              {dot ? <span className="angry-tab-dot" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      <div className="angry-panel">
        {activeTab === 'clock' ? (
          <div className="angry-clock-view">
            {(viewMode === 'analog' || viewMode === 'both') ? (
              <AnalogFace now={now} showSeconds={showSeconds} isRinging={showAlert} />
            ) : null}

            {(viewMode === 'digital' || viewMode === 'both') ? (
              <div className="angry-digital-box">
                <div className="angry-digital-time">
                  <span>{timeText}</span>
                  {period ? <span className="angry-digital-period">{period}</span> : null}
                </div>
                <div className="angry-digital-date">{fullDate}</div>
              </div>
            ) : (
              <div className="angry-digital-date">{fullDate}</div>
            )}

            <div className="angry-settings">
              <div className="angry-seg-group" aria-label="Display mode">
                {VIEW_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`angry-btn ${viewMode === m.id ? 'is-active' : ''}`}
                    onClick={() => handleViewChange(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="angry-toggle-row">
                <button
                  type="button"
                  className={`angry-btn ${use24Hour ? 'is-active' : ''}`}
                  onClick={() => setUse24Hour((prev) => !prev)}
                >
                  {use24Hour ? '24-Hour' : '12-Hour'}
                </button>
                <button
                  type="button"
                  className={`angry-btn ${showSeconds ? 'is-active' : ''}`}
                  onClick={() => setShowSeconds((prev) => !prev)}
                >
                  {showSeconds ? 'Seconds: ON' : 'Seconds: OFF'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'alarms' ? (
          <div className="angry-alarms-view">
            <form className="angry-alarm-form" onSubmit={handleAddAlarm}>
              <input
                type="time"
                className="angry-input"
                aria-label="Alarm time"
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                required
              />
              <input
                type="text"
                className="angry-input angry-input--grow"
                placeholder="Label (optional)"
                aria-label="Alarm label"
                maxLength={28}
                value={alarmLabel}
                onChange={(e) => setAlarmLabel(e.target.value)}
              />
              <button type="submit" className="angry-btn angry-btn--primary">
                Add
              </button>
            </form>

            <div className="angry-alarm-list">
              {alarms.length === 0 ? (
                <div className="angry-empty">No alarms set. Peace at last.</div>
              ) : (
                alarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className={`angry-alarm-item ${alarm.enabled ? '' : 'is-disabled'}`}
                  >
                    <div className="angry-alarm-info">
                      <span className="angry-alarm-time">{alarm.time}</span>
                      <span className="angry-alarm-label">{alarm.label}</span>
                    </div>
                    <div className="angry-alarm-actions">
                      <button
                        type="button"
                        className={`angry-btn ${alarm.enabled ? 'is-active' : ''}`}
                        onClick={() => handleToggleAlarm(alarm.id)}
                      >
                        {alarm.enabled ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        className="angry-btn angry-btn--danger"
                        aria-label={`Delete alarm ${alarm.time}`}
                        onClick={() => handleDeleteAlarm(alarm.id)}
                      >
                        Del
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {activeTab === 'timer' ? (
          <div className="angry-timer-view">
            <div className={`angry-readout ${timerFinished ? 'is-alert' : ''}`}>
              {formatTimer(timerRemainingMs)}
            </div>

            <div className="angry-timer-inputs">
              <label className="angry-field">
                <span>Min</span>
                <input
                  type="number"
                  min="0"
                  max="999"
                  className="angry-input angry-input--num"
                  disabled={timerRunning}
                  value={timerMinInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTimerMinInput(val);
                    const mins = Math.max(0, Math.min(999, parseInt(val, 10) || 0));
                    const secs = Math.max(0, Math.min(59, parseInt(timerSecInput, 10) || 0));
                    setTimerRemainingMs((mins * 60 + secs) * 1000);
                  }}
                />
              </label>
              <label className="angry-field">
                <span>Sec</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  className="angry-input angry-input--num"
                  disabled={timerRunning}
                  value={timerSecInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTimerSecInput(val);
                    const mins = Math.max(0, Math.min(999, parseInt(timerMinInput, 10) || 0));
                    const secs = Math.max(0, Math.min(59, parseInt(val, 10) || 0));
                    setTimerRemainingMs((mins * 60 + secs) * 1000);
                  }}
                />
              </label>
            </div>

            <div className="angry-preset-row">
              <button type="button" className="angry-btn" onClick={() => handleTimerPreset(0, 10)}>
                10s
              </button>
              <button type="button" className="angry-btn" onClick={() => handleTimerPreset(1, 0)}>
                1m
              </button>
              <button type="button" className="angry-btn" onClick={() => handleTimerPreset(5, 0)}>
                5m
              </button>
            </div>

            <div className="angry-control-row">
              <button
                type="button"
                className="angry-btn angry-btn--primary"
                onClick={handleTimerStartPause}
              >
                {timerRunning ? 'Pause' : timerRemainingMs > 0 && !timerFinished ? 'Start' : 'Start'}
              </button>
              <button type="button" className="angry-btn" onClick={handleTimerReset}>
                Reset
              </button>
            </div>
          </div>
        ) : null}

        {activeTab === 'stopwatch' ? (
          <div className="angry-stopwatch-view">
            <div className="angry-readout">{formatStopwatch(swElapsedMs)}</div>
            <div className="angry-control-row">
              <button
                type="button"
                className="angry-btn angry-btn--primary"
                onClick={handleSwStartPause}
              >
                {swRunning ? 'Pause' : swElapsedMs > 0 ? 'Resume' : 'Start'}
              </button>
              <button type="button" className="angry-btn" onClick={handleSwReset}>
                Reset
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
