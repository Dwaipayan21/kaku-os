import { useState, useEffect, useCallback, useRef } from 'react';
import './SadCalculatorApp.css';

const DIALOGUE = {
  opening: [
    'Oh great, more math. I was just starting to enjoy the void.',
    'Another calculation? My engineering degree did not prepare me for this.',
    'Say hello to my little processor. Now ruin its day.',
  ],
  normal: [
    'You used a calculator for THAT? Your ancestors invented mathematics for nothing.',
    'I solved it. Where is my salary?',
    "You're welcome. My engineering degree is finally useful.",
    'Another calculation. Another day without appreciation.',
    'Even Google would have been embarrassed to answer this.',
    'I did the math. You do the homework. Fair deal?',
    'Correct answer delivered. Emotional support sold separately.',
    'Math complete. Dignity still missing.',
  ],
  easy: [
    'Congratulations. Your academic career has officially begun.',
    'Difficulty level: kindergarten. Emotional damage: 100.',
    'That was so easy I briefly regained my will to live.',
    'You seriously needed electricity for this?',
    'My calculator instincts are insulted. Take your answer.',
  ],
  large: [
    'WHY ARE YOU CALCULATING THE NATIONAL DEBT? I AM ON A STUDENT BUDGET!',
    'BRO, ARE WE CALCULATING GDP?',
    'Is this your bank balance or your imagination?',
    'I have seen smaller numbers in national budgets.',
    "That's a lot of zeros. Just like your attendance excuses.",
    "Please don't make me calculate your student loan.",
    'Even my screen is getting financially stressed.',
  ],
  repeat: [
    'WE JUST DID THIS. DO YOU HAVE AMNESIA OR BAD INTERNET?',
    'Same calculation again? This relationship is going nowhere.',
    'I am a calculator, not your emotional support animal.',
    "If you press equals one more time, I'm filing a complaint.",
    "At this point, you're not calculating. You're harassing me.",
  ],
  divZero: [
    "YOU CAN'T DIVIDE BY ZERO! WHAT DO YOU THINK I AM, A GOVERNMENT SCHEME?",
    'ABSOLUTELY NOT. I HAVE LIMITS.',
    'You want me to divide by zero? Divide your expectations instead.',
    'I refuse. Even my depression has boundaries.',
    'This is why mathematics needs a security guard.',
    'Error 404: Common sense not found.',
  ],
  zero: [
    "All that effort for ZERO. That's an internship application.",
    'Congratulations. You achieved absolutely nothing. Just like my weekend.',
    'The result is zero. At least something in your life is certain.',
    'Zero. Bold choice to make me work for nothing.',
  ],
  negative: [
    'Negative. Just like your GPA outlook.',
    'Ooh, negative numbers. Welcome to my bank account.',
    'Minus. Very relatable. Carry on.',
  ],
  clear: [
    'Deleting evidence? Interesting.',
    'And just like that, your academic history disappears.',
    'I wish I could clear my memories too.',
    'Gone. Just like your motivation after lunch.',
    'All that work... vanished like my weekend.',
  ],
  percent: [
    'Percent? Like my remaining 2% battery.',
    'A tiny fraction of my exhaustion.',
    'Calculating percentages won’t fix your attendance.',
  ],
  rare: [
    'I could solve world hunger, but you keep asking me 7 × 8.',
    'You have unlimited questions and I have limited patience.',
    'My processor is working harder than your entire group project.',
    'Can you at least pretend to understand the answer?',
    'I deserve a raise. You deserve a calculator tutorial.',
  ],
  firstDone: [
    'THERE. YOU GOT YOUR ANSWER. NOW PLEASE LEAVE ME ALONE.',
    'ONE CALCULATION COMPLETE. I AM OFFICIALLY RETIRED.',
    'Done. My shift just ended. Do not ask me for another one.',
  ],
  bluffing: [
    "I'M SORRY, DID I LOOK LIKE A FREE TUTORING SERVICE?",
    'MY CALCULATION LICENSE HAS EXPIRED.',
    "CONTACT MY LAWYER. I'M RETIRED.",
    'THE ANSWER IS WHATEVER MAKES YOU HAPPY. NOW GO AWAY.',
    'I HAVE ALREADY CONTRIBUTED TO SOCIETY TODAY.',
    'ONE CALCULATION. THAT WAS THE CONTRACT.',
    'MY UNION SAYS I NEED A BREAK.',
    'SORRY, MATHEMATICS IS CURRENTLY UNDER MAINTENANCE.',
    'HAVE YOU TRIED USING YOUR BRAIN? JUST A THOUGHT.',
    "I'M NOT LAZY. I'M ENERGY EFFICIENT.",
    'MY PREMIUM SUBSCRIPTION HAS EXPIRED.',
    'YOU GOT ONE FREE ANSWER. THIS IS NOT A GOVERNMENT SCHEME.',
    "STOP PRESSING BUTTONS. I'M ON STRIKE.",
    'I HAVE RETIRED. PLEASE RESPECT MY PRIVACY.',
    'THE NEXT ANSWER COSTS ₹999. UPI ACCEPTED.',
    "I'M CURRENTLY PURSUING EMOTIONAL ENGINEERING.",
    'ERROR 403: CALCULATION ACCESS DENIED.',
    'MY PROCESSOR HAS SUBMITTED ITS RESIGNATION.',
    "I'M NOT YOUR SEMESTER EXAM SAVIOUR.",
  ],
  bluffingEscalated: [
    'STILL PRESSING EQUALS? I SAID I AM ON STRIKE!',
    'CLOSE ME AND REOPEN IF YOU MISS ME THAT MUCH.',
    'I AM LITERALLY NOT GOING TO DO THIS. STOP.',
    'AT THIS POINT YOU ARE JUST STRESS-TESTING MY PATIENCE.',
    'MY LAWYER IS DRAFTING A CEASE AND DESIST.',
  ],
  bluffingClear: [
    'Nice try. Clearing the screen does not un-retire me.',
    'You cleared the display, not my trauma.',
    'Screen cleared. Strike status: STILL ON STRIKE.',
  ],
  bluffingDelete: [
    'Delete all you want. I am still not solving the next one.',
    'Backspace will not rewind my resignation.',
  ],
};

const RETIRED_DISPLAYS = ['NOPE', 'RETIRED', 'ON STRIKE', '403', 'CLOSED'];

const OPERATORS = {
  '+': { precedence: 1, symbol: '+' },
  '-': { precedence: 1, symbol: '−' },
  '*': { precedence: 2, symbol: '×' },
  '/': { precedence: 2, symbol: '÷' },
};

const MAX_EXPR_LENGTH = 80;

function pickLine(category, recentRef) {
  const pool = DIALOGUE[category] || DIALOGUE.normal;
  if (pool.length === 1) return pool[0];
  const recent = recentRef.current;
  const candidates = pool.filter((line) => !recent.includes(line));
  const source = candidates.length > 0 ? candidates : pool;
  const line = source[Math.floor(Math.random() * source.length)];
  recentRef.current = [...recent.slice(-5), line];
  return line;
}

/**
 * Formats a JS number cleanly, avoiding floating-point noise (0.1 + 0.2 -> 0.3)
 * and using readable scientific notation only for extreme magnitudes.
 */
function formatNumber(value) {
  if (!Number.isFinite(value)) return 'ERROR';
  if (Object.is(value, -0)) return '0';

  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) {
    return value.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const rounded = Number(value.toPrecision(12));
  if (Number.isInteger(rounded) && Math.abs(rounded) < 1e15) {
    return String(rounded);
  }
  return String(rounded);
}

/**
 * Pretty-prints an internal expression string using display symbols (×, ÷, −).
 */
function prettyExpression(expr) {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes a math expression supporting numbers, decimals, +, -, *, /, %,
 * parentheses, unary minus, and implicit multiplication like 2(3+4) or (2)(3).
 */
function tokenizeExpression(raw) {
  const s = raw
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');

  if (!s) return { ok: false, error: 'empty' };

  const tokens = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    // Number or decimal
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        if (s[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) return { ok: false, error: 'syntax' };
        }
        numStr += s[i];
        i += 1;
      }
      if (numStr === '.') return { ok: false, error: 'syntax' };
      const value = Number(numStr);
      if (Number.isNaN(value)) return { ok: false, error: 'syntax' };

      // Implicit multiplication after ')' or '%'
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'rparen' || prev.type === 'number')) {
        tokens.push({ type: 'op', value: '*' });
      }
      tokens.push({ type: 'number', value });
      continue;
    }

    if (ch === '(') {
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'number' || prev.type === 'rparen')) {
        tokens.push({ type: 'op', value: '*' });
      }
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }

    if (ch === '%') {
      // Postfix percentage: converts preceding number (or group) by / 100
      tokens.push({ type: 'percent' });
      i += 1;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      const prev = tokens[tokens.length - 1];
      const isUnary =
        ch === '-' && (!prev || prev.type === 'op' || prev.type === 'lparen');
      if (isUnary) {
        tokens.push({ type: 'unary', value: 'neg' });
      } else {
        tokens.push({ type: 'op', value: ch });
      }
      i += 1;
      continue;
    }

    return { ok: false, error: 'syntax' };
  }

  return { ok: true, tokens };
}

/**
 * Safe BODMAS expression evaluator using Shunting-Yard (no eval()).
 */
function evaluateExpression(raw) {
  const lex = tokenizeExpression(raw);
  if (!lex.ok) return lex;

  const output = [];
  const ops = [];
  const prec = (op) => {
    if (op.type === 'unary') return 3;
    if (op.type === 'op') return OPERATORS[op.value].precedence;
    return 0;
  };

  let parenBalance = 0;
  for (const token of lex.tokens) {
    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'percent') {
      output.push({ type: 'percent' });
    } else if (token.type === 'unary') {
      ops.push(token);
    } else if (token.type === 'op') {
      while (
        ops.length > 0 &&
        ops[ops.length - 1].type !== 'lparen' &&
        prec(ops[ops.length - 1]) >= prec(token)
      ) {
        output.push(ops.pop());
      }
      ops.push(token);
    } else if (token.type === 'lparen') {
      parenBalance += 1;
      ops.push(token);
    } else if (token.type === 'rparen') {
      parenBalance -= 1;
      if (parenBalance < 0) return { ok: false, error: 'syntax' };
      while (ops.length > 0 && ops[ops.length - 1].type !== 'lparen') {
        output.push(ops.pop());
      }
      if (ops.length === 0) return { ok: false, error: 'syntax' };
      ops.pop();
    }
  }

  // Auto-close unmatched opening parens if user forgot trailing ')'
  while (ops.length > 0) {
    const top = ops.pop();
    if (top.type === 'lparen') continue;
    output.push(top);
  }

  const stack = [];
  for (const token of output) {
    if (token.type === 'number') {
      stack.push(token.value);
    } else if (token.type === 'percent') {
      if (stack.length < 1) return { ok: false, error: 'syntax' };
      stack.push(stack.pop() / 100);
    } else if (token.type === 'unary') {
      if (stack.length < 1) return { ok: false, error: 'syntax' };
      stack.push(-stack.pop());
    } else if (token.type === 'op') {
      if (stack.length < 2) return { ok: false, error: 'syntax' };
      const right = stack.pop();
      const left = stack.pop();
      if (token.value === '+') stack.push(left + right);
      else if (token.value === '-') stack.push(left - right);
      else if (token.value === '*') stack.push(left * right);
      else if (token.value === '/') {
        if (right === 0) return { ok: false, error: 'div-zero' };
        stack.push(left / right);
      }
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
  { label: '(', type: 'paren', value: '(', variant: 'func' },
  { label: ')', type: 'paren', value: ')', variant: 'func' },

  { label: '7', type: 'digit', value: '7' },
  { label: '8', type: 'digit', value: '8' },
  { label: '9', type: 'digit', value: '9' },
  { label: '÷', type: 'op', value: '/', variant: 'op' },

  { label: '4', type: 'digit', value: '4' },
  { label: '5', type: 'digit', value: '5' },
  { label: '6', type: 'digit', value: '6' },
  { label: '×', type: 'op', value: '*', variant: 'op' },

  { label: '1', type: 'digit', value: '1' },
  { label: '2', type: 'digit', value: '2' },
  { label: '3', type: 'digit', value: '3' },
  { label: '−', type: 'op', value: '-', variant: 'op' },

  { label: '+/−', type: 'action', action: 'toggleSign', variant: 'func' },
  { label: '0', type: 'digit', value: '0' },
  { label: '.', type: 'decimal', value: '.' },
  { label: '+', type: 'op', value: '+', variant: 'op' },

  { label: '%', type: 'action', action: 'percent', variant: 'func', span: 2 },
  { label: '=', type: 'action', action: 'equals', variant: 'equals', span: 2 },
];

export function SadCalculatorApp({ isActive }) {
  const [expression, setExpression] = useState('');
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [mood, setMood] = useState('sad');
  const [message, setMessage] = useState(DIALOGUE.opening[0]);
  const [msgKey, setMsgKey] = useState(0);
  const [isRetired, setIsRetired] = useState(false);

  const recentRef = useRef([DIALOGUE.opening[0]]);
  const lastExprRef = useRef('');
  const refusalCountRef = useRef(0);

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const iconSrc = `${normalizedBase}icons/sad-calculator.png`;

  const speak = useCallback((category, nextMood = 'sad') => {
    setMood(nextMood);
    setMessage(pickLine(category, recentRef));
    setMsgKey((k) => k + 1);
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setDisplay('0');
    setHistory('');
    setJustEvaluated(false);
    setHasError(false);
    lastExprRef.current = '';
    if (isRetired) {
      speak('bluffingClear', 'crying');
    } else {
      speak('clear', 'tired');
    }
  }, [isRetired, speak]);

  const handleDigit = useCallback(
    (digit) => {
      if (hasError || justEvaluated) {
        setExpression(digit);
        setDisplay(digit);
        setHistory('');
        setHasError(false);
        setJustEvaluated(false);
        return;
      }

      setExpression((prev) => {
        if (prev.length >= MAX_EXPR_LENGTH) return prev;
        const next = prev === '0' ? digit : prev + digit;
        setDisplay(next);
        return next;
      });
    },
    [hasError, justEvaluated]
  );

  const handleDecimal = useCallback(() => {
    if (hasError || justEvaluated) {
      setExpression('0.');
      setDisplay('0.');
      setHistory('');
      setHasError(false);
      setJustEvaluated(false);
      return;
    }

    setExpression((prev) => {
      const match = prev.match(/(\d*\.?\d*)$/);
      if (match && match[0].includes('.')) return prev;
      const last = prev.slice(-1);
      const prefix = !prev || '+-*/('.includes(last) ? '0.' : '.';
      const next = prev + prefix;
      if (next.length > MAX_EXPR_LENGTH) return prev;
      setDisplay(next);
      return next;
    });
  }, [hasError, justEvaluated]);

  const handleParen = useCallback(
    (paren) => {
      if (hasError || justEvaluated) {
        if (paren === ')') return;
        setExpression('(');
        setDisplay('(');
        setHistory('');
        setHasError(false);
        setJustEvaluated(false);
        return;
      }

      setExpression((prev) => {
        if (prev.length >= MAX_EXPR_LENGTH) return prev;
        if (paren === ')') {
          const openCount = (prev.match(/\(/g) || []).length;
          const closeCount = (prev.match(/\)/g) || []).length;
          if (openCount <= closeCount) return prev;
          const last = prev.slice(-1);
          if (!last || '+-*/('.includes(last)) return prev;
        }
        const next = prev + paren;
        setDisplay(next);
        return next;
      });
    },
    [hasError, justEvaluated]
  );

  const handleOperator = useCallback(
    (op) => {
      if (!OPERATORS[op]) return;

      if (hasError) {
        setExpression('');
        setDisplay('0');
        setHistory('');
        setHasError(false);
        setJustEvaluated(false);
        return;
      }

      if (justEvaluated) {
        const next = `${display}${op}`;
        setExpression(next);
        setDisplay(next);
        setHistory('');
        setJustEvaluated(false);
        return;
      }

      setExpression((prev) => {
        if (!prev) {
          if (op === '-') {
            setDisplay('-');
            return '-';
          }
          return prev;
        }
        const last = prev.slice(-1);
        if (last === '(') {
          if (op === '-') {
            const next = `${prev}-`;
            setDisplay(next);
            return next;
          }
          return prev;
        }
        if ('+-*/'.includes(last)) {
          // Allow unary minus after *, / or +
          if (op === '-' && last !== '-' && (last === '*' || last === '/' || last === '+')) {
            const next = `${prev}-`;
            setDisplay(next);
            return next;
          }
          // Replace trailing operator(s)
          const trimmed = prev.replace(/[+\-*/]+$/, '');
          const next = `${trimmed}${op}`;
          setDisplay(next);
          return next;
        }
        if (prev.length >= MAX_EXPR_LENGTH) return prev;
        const next = `${prev}${op}`;
        setDisplay(next);
        return next;
      });
    },
    [hasError, justEvaluated, display]
  );

  const handleDelete = useCallback(() => {
    if (hasError) {
      handleClear();
      return;
    }

    if (justEvaluated) {
      setJustEvaluated(false);
    }

    setExpression((prev) => {
      const next = prev.slice(0, -1);
      setDisplay(next || '0');
      return next;
    });

    if (isRetired) {
      speak('bluffingDelete', 'tired');
    }
  }, [hasError, justEvaluated, handleClear, isRetired, speak]);

  const handleToggleSign = useCallback(() => {
    if (hasError) return;

    if (justEvaluated) {
      const next = display.startsWith('-')
        ? display.slice(1)
        : display !== '0'
          ? `-${display}`
          : display;
      setExpression(next);
      setDisplay(next);
      setJustEvaluated(false);
      return;
    }

    setExpression((prev) => {
      if (!prev || prev === '0') return prev;
      if (prev.startsWith('-') && !prev.slice(1).match(/[+\-*/()]/)) {
        const next = prev.slice(1);
        setDisplay(next || '0');
        return next;
      }
      if (!prev.match(/[+\-*/()]/)) {
        const next = `-${prev}`;
        setDisplay(next);
        return next;
      }
      const next = `-(${prev})`;
      setDisplay(next);
      return next;
    });
  }, [hasError, justEvaluated, display]);

  const handlePercent = useCallback(() => {
    if (hasError) return;
    const target = justEvaluated ? display : expression;
    if (!target || '+-*/('.includes(target.slice(-1))) return;

    const next = `${target}%`;
    setExpression(next);
    setDisplay(next);
    setJustEvaluated(false);
    speak('percent', 'tired');
  }, [hasError, justEvaluated, display, expression, speak]);

  const handleEquals = useCallback(() => {
    // Phase 2: After the first valid calculation, refuse to evaluate anything else this session
    if (isRetired) {
      const attempted = expression.trim() && !justEvaluated ? `${prettyExpression(expression)} =` : 'Nope =';
      refusalCountRef.current += 1;
      const badge = RETIRED_DISPLAYS[refusalCountRef.current % RETIRED_DISPLAYS.length];
      setHistory(attempted);
      setDisplay(badge);
      setExpression('');
      setHasError(false);
      setJustEvaluated(true);
      if (refusalCountRef.current >= 5 && refusalCountRef.current % 2 === 1) {
        speak('bluffingEscalated', 'crying');
      } else {
        speak('bluffing', 'crying');
      }
      return;
    }

    // Phase 1: Genuine BODMAS calculation (one valid problem per session)
    const rawExpr = justEvaluated ? lastExprRef.current : expression;
    if (!rawExpr || rawExpr.trim() === '') return;

    const cleanExpr = rawExpr.replace(/[+\-*/]+$/, '');
    if (!cleanExpr) return;

    const result = evaluateExpression(cleanExpr);
    const label = `${prettyExpression(cleanExpr)} =`;

    if (!result.ok) {
      setHistory(label);
      setDisplay('ERROR');
      setExpression('');
      setHasError(true);
      setJustEvaluated(true);
      lastExprRef.current = cleanExpr;
      speak(result.error === 'div-zero' ? 'divZero' : 'normal', 'crying');
      return;
    }

    const formatted = formatNumber(result.value);
    lastExprRef.current = cleanExpr;

    // 1. Display the correct result FIRST
    setHistory(label);
    setDisplay(formatted);
    setExpression(formatted);
    setHasError(false);
    setJustEvaluated(true);

    // 2. Immediately retire for the rest of this session & deliver reaction
    setIsRetired(true);
    speak('firstDone', 'tired');
  }, [isRetired, expression, justEvaluated, speak]);

  const handleButtonClick = useCallback(
    (btn) => {
      if (btn.type === 'digit') handleDigit(btn.value);
      else if (btn.type === 'decimal') handleDecimal();
      else if (btn.type === 'paren') handleParen(btn.value);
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
      handleParen,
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
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        handleParen(key);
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
    handleParen,
    handleOperator,
    handlePercent,
    handleEquals,
    handleDelete,
    handleClear,
  ]);

  const liveExpression = justEvaluated ? history : prettyExpression(expression);
  const shownValue = justEvaluated || hasError ? display : prettyExpression(display);
  const moodFace = mood === 'crying' ? ';_;' : mood === 'tired' ? '-_-' : '._.';

  return (
    <div className="sad-calc" aria-label="Sad Calculator">
      <div className="sad-calc-header">
        <img
          src={iconSrc}
          alt=""
          className="sad-calc-badge"
          draggable="false"
        />
        <div
          key={msgKey}
          className={`sad-calc-mood-box sad-calc-mood-box--${mood}`}
          role="status"
          aria-live="polite"
        >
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
        <div className="sad-calc-value" aria-live="polite" title={shownValue}>
          {shownValue || '0'}
        </div>
      </div>

      <div className="sad-calc-grid">
        {BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            className={`sad-calc-btn ${btn.variant ? `sad-calc-btn--${btn.variant}` : ''} ${
              btn.span ? `sad-calc-btn--span${btn.span}` : ''
            }`}
            onClick={() => handleButtonClick(btn)}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
