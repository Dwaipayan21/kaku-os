import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  cartReducer,
  loadCart,
  MAX_QTY,
  sanitizeCart,
  selectCartTotal,
  selectItemCount,
  selectLines,
  selectLineTotal,
} from './cartReducer.js';
import { PRODUCT_MAP } from './products.js';

describe('cartReducer', () => {
  it('adds items, increments up to MAX_QTY (10), and ignores unknown ids', () => {
    let cart = {};
    cart = cartReducer(cart, { type: 'ADD', id: 'unknown-item' });
    assert.deepEqual(cart, {});

    cart = cartReducer(cart, { type: 'ADD', id: 'pixel-mouse' });
    assert.deepEqual(cart, { 'pixel-mouse': 1 });

    for (let i = 0; i < 15; i += 1) {
      cart = cartReducer(cart, { type: 'INCREMENT', id: 'pixel-mouse' });
    }
    assert.equal(cart['pixel-mouse'], MAX_QTY);
  });

  it('decrements and removes item when decrementing at 1', () => {
    let cart = { 'mystery-usb': 2 };
    cart = cartReducer(cart, { type: 'DECREMENT', id: 'mystery-usb' });
    assert.deepEqual(cart, { 'mystery-usb': 1 });

    cart = cartReducer(cart, { type: 'DECREMENT', id: 'mystery-usb' });
    assert.deepEqual(cart, {});
  });

  it('removes and clears items', () => {
    let cart = { 'mystery-usb': 2, 'pixel-mouse': 1 };
    cart = cartReducer(cart, { type: 'REMOVE', id: 'mystery-usb' });
    assert.deepEqual(cart, { 'pixel-mouse': 1 });

    cart = cartReducer(cart, { type: 'CLEAR' });
    assert.deepEqual(cart, {});
  });

  it('computes itemCount, lineTotal, lines, and cartTotal accurately', () => {
    const cart = { 'pixel-mouse': 2, 'mystery-usb': 3 };
    assert.equal(selectItemCount(cart), 5);
    assert.equal(selectLineTotal('pixel-mouse', 2), PRODUCT_MAP['pixel-mouse'].price * 2);
    assert.equal(
      selectCartTotal(cart),
      PRODUCT_MAP['pixel-mouse'].price * 2 + PRODUCT_MAP['mystery-usb'].price * 3
    );
    assert.equal(selectLines(cart).length, 2);
  });

  it('sanitizes and drops invalid persisted cart data on load', () => {
    const dirty = {
      'pixel-mouse': 99,
      'mystery-usb': -3,
      'fake-id': 2,
      'kaku-cd': 'bad',
    };
    assert.deepEqual(sanitizeCart(dirty), { 'pixel-mouse': MAX_QTY });

    const mockStorage = {
      getItem: () => JSON.stringify(dirty),
    };
    assert.deepEqual(loadCart(mockStorage), { 'pixel-mouse': MAX_QTY });

    const corruptStorage = {
      getItem: () => '{not-json',
    };
    assert.deepEqual(loadCart(corruptStorage), {});
  });
});
