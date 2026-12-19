import { PRODUCT_MAP } from './products.js';

export const CART_STORAGE_KEY = 'kaku.mart.cart.v1';
export const MAX_QTY = 10;

export function sanitizeCart(raw, productMap = PRODUCT_MAP) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean = {};
  for (const [id, qty] of Object.entries(raw)) {
    if (!productMap[id]) continue;
    const num = Number(qty);
    if (!Number.isInteger(num) || num < 1) continue;
    clean[id] = Math.min(num, MAX_QTY);
  }
  return clean;
}

export function loadCart(storage = globalThis.localStorage, productMap = PRODUCT_MAP) {
  try {
    if (!storage) return {};
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeCart(JSON.parse(raw), productMap);
  } catch {
    return {};
  }
}

export function saveCart(cart, storage = globalThis.localStorage) {
  try {
    if (!storage) return;
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors
  }
}

export function cartReducer(state, action, productMap = PRODUCT_MAP) {
  switch (action.type) {
    case 'ADD': {
      const { id } = action;
      if (!productMap[id]) return state;
      const current = state[id] || 0;
      const nextQty = Math.min(MAX_QTY, current + 1);
      if (nextQty === current) return state;
      return { ...state, [id]: nextQty };
    }

    case 'INCREMENT': {
      const { id } = action;
      if (!productMap[id] || !state[id]) return state;
      const nextQty = Math.min(MAX_QTY, state[id] + 1);
      if (nextQty === state[id]) return state;
      return { ...state, [id]: nextQty };
    }

    case 'DECREMENT': {
      const { id } = action;
      if (!state[id]) return state;
      if (state[id] <= 1) {
        const next = { ...state };
        delete next[id];
        return next;
      }
      return { ...state, [id]: state[id] - 1 };
    }

    case 'REMOVE': {
      const { id } = action;
      if (!state[id]) return state;
      const next = { ...state };
      delete next[id];
      return next;
    }

    case 'CLEAR': {
      return {};
    }

    default:
      return state;
  }
}

export function selectItemCount(cart) {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

export function selectLineTotal(id, qty, productMap = PRODUCT_MAP) {
  const product = productMap[id];
  return product ? product.price * qty : 0;
}

export function selectLines(cart, productMap = PRODUCT_MAP) {
  return Object.entries(cart)
    .filter(([id, qty]) => productMap[id] && qty > 0)
    .map(([id, qty]) => {
      const product = productMap[id];
      return {
        id,
        product,
        qty,
        lineTotal: product.price * qty,
      };
    });
}

export function selectCartTotal(cart, productMap = PRODUCT_MAP) {
  return selectLines(cart, productMap).reduce((sum, line) => sum + line.lineTotal, 0);
}
