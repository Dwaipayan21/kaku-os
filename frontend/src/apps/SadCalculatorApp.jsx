import { useState, useEffect, useCallback, useRef } from 'react';
import './SadCalculatorApp.css';

const MESSAGES = {
  opening: 'Oh... another calculation. My life is just numbers.',
  success: [
    'There. Happy now?',
    'Done. I felt nothing.',
    'Fine. Take your answer.',
  ],
  difficult: [
    'I need a break.',
    'That hurt a little.',
    'Why so many operators?',
  ],
  repeat: [
    'You again? I barely recovered.',
    'We just did one...',
    'Do you ever rest?',
  ],
  clear: 'All that work... gone.',
  divZero: 'WHY WOULD YOU DO THIS TO ME?',
  large: "That's a lot. I'm not emotionally prepared.",
  negative: 'Everything is negative. Like me.',
  percent: 'A tiny fraction of my exhaustion.',
};

const OPERATORS = {
  '+': { precedence: 1, symbol: '+' },
  '-': { precedence: 1, symbol: '−' },
  '*': { precedence: 2, symbol: '×' },
  '/': { precedence: 2, symbol: '÷' },
};

const MAX_DISPLAY_LENGTH = 16;

function pickMessage(list, seed) {
  if (!Array.isArray(list)) return list;
  return list[seed % list.length];
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'ERROR';
  if (Object.is(value, -0)) return '0';

  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
    return value.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const rounded = Number(value.toPrecision(12));
  const str = String(rounded);
  return str.length > MAX_DISPLAY_LENGTH
    ? rounded.toExponential(6).replace(/\.?0+e/, 'e')
    : str;
}

function formatExpression(tokens, current) {
  const mapped = tokens.map((token) =>
    OPERATORS[token] ? OPERATORS[token].symbol : token
  );
  if (current !== null && current !== undefined && current !== '') {
    mapped.push(current);
  }
  return mapped.join(' ');
}

function evaluateTokens(tokens) {
  if (tokens.length === 0) return { ok: true, value: 0 };

  const output = [];
  const ops = [];

  for (const token of tokens) {
    if (OPERATORS[token]) {
      while (
        ops.length > 0 &&
        OPERATORS[ops[ops.length - 1]].precedence >= OPERATORS[token].precedence
      ) {
        output.push(ops.pop());
      }
      ops.push(token);
    } else {
      const num = Number(token);
      if (Number.isNaN(num)) return { ok: false, error: 'syntax' };
      output.push(num);
    }
  }

  while (ops.length > 0) {
    output.push(ops.pop());
  }

  const stack = [];
  for (const item of output) {
    if (typeof item === 'number') {
      stack.push(item);
      continue;
    }

    if (stack.length < 2) return { ok: false, error: 'syntax' };
    const right = stack.pop();
    const left = stack.pop();

    switch (item) {
      case '+':
        stack.push(left + right);
        break;
      case '-':
        stack.push(left - right);
        break;
      case '*':
        stack.push(left * right);
        break;
      case '/':
        if (right === 0) return { ok: false, error: 'div-zero' };
        stack.push(left / right);
        break;
      default:
        return { ok: false, error: 'syntax' };
    }
  }

  if (stack.length !== 1 || !Number.isFinite(stack[0])) {
    return { ok: false, error: 'overflow' };
  }

  return { ok: true, value: stack[0] };
}

function isEditableElement(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = target.tagName ? target.tagName.toLowerCase() : '';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return Boolean(target.isContentEditable);
}

const BUTTONS = [
  { label: 'AC', type: 'action', action: 'clear', variant: 'danger' },
  { label: 'DEL', type: 'action', action: 'delete', variant: 'func' },
  { label: '%', type: 'action', action: 'percent', variant: 'func' },
  { label: '÷', type: 'op', value: '/', variant: 'op' },

  { label: '7', type: 'digit', value: '7' },
  { label: '8', type: 'digit', value: '8' },
  { label: '9', type: 'digit', value: '9' },
  { label: '×', type: 'op', value: '*', variant: 'op' },

  { label: '4', type: 'digit', value: '4' },
  { label: '5', type: 'digit', value: '5' },
  { label: '6', type: 'digit', value: '6' },
  { label: '−', type: 'op', value: '-', variant: 'op' },

  { label: '1', type: 'digit', value: '1' },
  { label: '2', type: 'digit', value: '2' },
  { label: '3', type: 'digit', value: '3' },
  { label: '+', type: 'op', value: '+', variant: 'op' },

  { label: '+/−', type: 'action', action: 'toggleSign', variant: 'func' },
  { label: '0', type: 'digit', value: '0' },
  { label: '.', type: 'decimal', value: '.' },
  { label: '=', type: 'action', action: 'equals', variant: 'equals' },
];

export function SadCalculatorApp({ isActive }) {
  const [tokens, setTokens] = useState([]);
  const [current, setCurrent] = useState('0');
  const [history, setHistory] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [mood, setMood] = useState('sad');
  const [message, setMessage] = useState(MESSAGES.opening);
  const calcCountRef = useRef(0);

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const iconSrc = `${normalizedBase}icons/sad-calculator.png`;

  const handleClear = useCallback(() => {
    setTokens([]);
    setCurrent('0');
    setHistory('');
    setJustEvaluated(false);
    setHasError(false);
    setMood('tired');
    setMessage(MESSAGES.clear);
  }, []);

  const handleDigit = useCallback(
    (digit) => {
      if (hasError) {
        setTokens([]);
        setCurrent(digit);
        setHistory('');
        setHasError(false);
        setJustEvaluated(false);
        setMood('sad');
        return;
      }

      if (justEvaluated) {
        setTokens([]);
        setCurrent(digit);
        setHistory('');
        setJustEvaluated(false);
        setMood('sad');
        return;
      }

      setCurrent((prev) => {
        if (prev === '0') return digit;
        if (prev === '-0') return `-${digit}`;
        if (prev.length >= MAX_DISPLAY_LENGTH) return prev;
        return prev + digit;
      });
    },
    [hasError, justEvaluated]
  );

  const handleDecimal = useCallback(() => {
    if (hasError || justEvaluated) {
      setTokens([]);
      setCurrent('0.');
      setHistory('');
      setHasError(false);
      setJustEvaluated(false);
      setMood('sad');
      return;
    }

    setCurrent((prev) => {
      if (prev.includes('.')) return prev;
      if (prev === '') return '0.';
      if (prev.length >= MAX_DISPLAY_LENGTH - 1) return prev;
      return `${prev}.`;
    });
  }, [hasError, justEvaluated]);

  const handleDelete = useCallback(() => {
    if (hasError) {
      handleClear();
      return;
    }

    if (justEvaluated) {
      setJustEvaluated(false);
    }

    setCurrent((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) {
        return '0';
      }
      return prev.slice(0, -1);
    });
  }, [hasError, justEvaluated, handleClear]);

  const handleToggleSign = useCallback(() => {
    if (hasError) return;

    setJustEvaluated(false);
    setCurrent((prev) => {
      if (prev === '0' || prev === '') return prev;
      const next = prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
      if (next.startsWith('-')) {
        setMood('sad');
        setMessage(MESSAGES.negative);
      }
      return next;
    });
  }, [hasError]);

  const handlePercent = useCallback(() => {
    if (hasError) return;

    const num = Number(current);
    if (Number.isNaN(num)) return;

    const result = num / 100;
    const formatted = formatNumber(result);
    setCurrent(formatted);
    setJustEvaluated(false);
    setMood('tired');
    setMessage(MESSAGES.percent);
  }, [current, hasError]);

  const handleOperator = useCallback(
    (op) => {
      if (!OPERATORS[op]) return;

      if (hasError) {
        setTokens([]);
        setCurrent('0');
        setHistory('');
        setHasError(false);
        setJustEvaluated(false);
        return;
      }

      if (justEvaluated) {
        setTokens([current, op]);
        setCurrent('');
        setHistory('');
        setJustEvaluated(false);
        return;
      }

      if (current === '' && tokens.length > 0 && OPERATORS[tokens[tokens.length - 1]]) {
        setTokens((prev) => [...prev.slice(0, -1), op]);
        return;
      }

      const value = current === '' || current === '-' ? '0' : current;
      const normalized = value.endsWith('.') ? value.slice(0, -1) : value;
      setTokens((prev) => [...prev, normalized, op]);
      setCurrent('');
    },
    [current, tokens, hasError, justEvaluated]
  );

  const handleEquals = useCallback(() => {
    if (hasError) return;

    let exprTokens = [...tokens];
    if (current !== '' && current !== '-') {
      const normalized = current.endsWith('.') ? current.slice(0, -1) : current;
      exprTokens.push(normalized);
    } else if (exprTokens.length > 0 && OPERATORS[exprTokens[exprTokens.length - 1]]) {
      exprTokens = exprTokens.slice(0, -1);
    }

    if (exprTokens.length === 0) return;

    const expressionLabel = formatExpression(exprTokens);
    const result = evaluateTokens(exprTokens);

    if (!result.ok) {
      setHistory(`${expressionLabel} =`);
      setTokens([]);
      setCurrent('ERROR');
      setHasError(true);
      setJustEvaluated(true);
      setMood('crying');
      setMessage(
        result.error === 'div-zero'
          ? MESSAGES.divZero
          : 'I cannot even process that...'
      );
      return;
    }

    const formatted = formatNumber(result.value);
    const operatorCount = exprTokens.filter((t) => OPERATORS[t]).length;
    calcCountRef.current += 1;
    const count = calcCountRef.current;

    setHistory(`${expressionLabel} =`);
    setTokens([]);
    setCurrent(formatted);
    setJustEvaluated(true);
    setHasError(false);

    if (Math.abs(result.value) >= 1_000_000) {
      setMood('crying');
      setMessage(MESSAGES.large);
    } else if (operatorCount >= 2) {
      setMood('tired');
      setMessage(pickMessage(MESSAGES.difficult, count));
    } else if (count >= 4 && count % 2 === 0) {
      setMood('tired');
      setMessage(pickMessage(MESSAGES.repeat, count));
    } else if (result.value < 0) {
      setMood('sad');
      setMessage(MESSAGES.negative);
    } else {
      setMood('sad');
      setMessage(pickMessage(MESSAGES.success, count));
    }
  }, [tokens, current, hasError]);

  const handleButtonClick = useCallback(
    (btn) => {
      if (btn.type === 'digit') handleDigit(btn.value);
      else if (btn.type === 'decimal') handleDecimal();
      else if (btn.type === 'op') handleOperator(btn.value);
      else if (btn.action === 'clear') handleClear();
      else if (btn.action === 'delete') handleDelete();
      else if (btn.action === 'percent') handlePercent();
      else if (btn.action === 'toggleSign') handleToggleSign();
      else if (btn.action === 'equals') handleEquals();
    },
    [
      handleDigit,
      handleDecimal,
      handleOperator,
      handleClear,
      handleDelete,
      handlePercent,
      handleToggleSign,
      handleEquals,
    ]
  );

  useEffect(() => {
    if (!isActive) return undefined;

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableElement(e.target)) return;

      const { key } = e;

      if (key >= '0' && key <= '9') {
        e.preventDefault();
        handleDigit(key);
      } else if (key === '.') {
        e.preventDefault();
        handleDecimal();
      } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        e.preventDefault();
        handleOperator(key);
      } else if (key === '%') {
        e.preventDefault();
        handlePercent();
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isActive,
    handleDigit,
    handleDecimal,
    handleOperator,
    handlePercent,
    handleEquals,
    handleDelete,
    handleClear,
  ]);

  const liveExpression =
    tokens.length > 0 ? formatExpression(tokens, current) : history;

  const displayValue = current === '' ? '0' : current;

  const moodFace =
    mood === 'crying' ? ';_;' : mood === 'tired' ? '-_-' : '._.';

  return (
    <div className="sad-calc" aria-label="Sad Calculator">
      <div className="sad-calc-header">
        <img
          src={iconSrc}
          alt=""
          className="sad-calc-badge"
          draggable="false"
        />
        <div className="sad-calc-mood-box" role="status" aria-live="polite">
          <span className={`sad-calc-face sad-calc-face--${mood}`} aria-hidden="true">
            {moodFace}
          </span>
          <span className="sad-calc-msg">{message}</span>
        </div>
      </div>

      <div className={`sad-calc-display ${hasError ? 'is-error' : ''}`}>
        <div className="sad-calc-expression" title={liveExpression}>
          {liveExpression || '\u00A0'}
        </div>
        <div className="sad-calc-value" aria-live="polite">
          {displayValue}
        </div>
      </div>

      <div className="sad-calc-grid">
        {BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            className={`sad-calc-btn ${btn.variant ? `sad-calc-btn--${btn.variant}` : ''}`}
            onClick={() => handleButtonClick(btn)}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
