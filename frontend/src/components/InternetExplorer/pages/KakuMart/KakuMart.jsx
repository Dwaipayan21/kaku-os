import { useReducer, useState, useEffect, useRef, useCallback } from 'react';
import { PRODUCTS } from './products';
import {
  cartReducer,
  loadCart,
  saveCart,
  selectCartTotal,
  selectItemCount,
  selectLines,
} from './cartReducer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { CartTable } from './components/CartTable';
import { Checkout } from './components/Checkout';
import { Confirmation } from './components/Confirmation';
import './KakuMart.css';

const VIEW_URLS = {
  shop: 'http://www.kakumart.com/',
  cart: 'http://www.kakumart.com/cart',
  checkout: 'http://www.kakumart.com/checkout',
  confirmation: 'http://www.kakumart.com/order',
};

function generateOrderNumber() {
  const chars = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
  return `KM-${chars}`;
}

export function KakuMart({ tabId, onUrlChange }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, () => loadCart());
  const [view, setView] = useState('shop'); // 'shop' | 'cart' | 'checkout' | 'confirmation'
  const [statusMessage, setStatusMessage] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  const statusTimerRef = useRef(null);
  const orderTimerRef = useRef(null);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    if (tabId) {
      onUrlChange?.(tabId, VIEW_URLS[view] || VIEW_URLS.shop);
    }
  }, [tabId, view, onUrlChange]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      if (orderTimerRef.current) clearTimeout(orderTimerRef.current);
    };
  }, []);

  const itemCount = selectItemCount(cart);
  const lines = selectLines(cart);
  const total = selectCartTotal(cart);

  const handleAdd = useCallback((product) => {
    dispatch({ type: 'ADD', id: product.id });
    setStatusMessage(`Added to cart: ${product.name}`);
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => {
      setStatusMessage('');
    }, 2000);
  }, []);

  const handlePlaceOrder = useCallback(() => {
    if (isPlacingOrder || lines.length === 0) return;
    setIsPlacingOrder(true);

    const snapshotLines = lines;
    const snapshotTotal = total;

    orderTimerRef.current = setTimeout(() => {
      setLastOrder({
        id: generateOrderNumber(),
        lines: snapshotLines,
        total: snapshotTotal,
      });
      dispatch({ type: 'CLEAR' });
      setIsPlacingOrder(false);
      setView('confirmation');
    }, 800);
  }, [isPlacingOrder, lines, total]);

  return (
    <div className={`kakumart ${isPlacingOrder ? 'cursor-busy' : ''}`}>
      <Header
        itemCount={itemCount}
        total={total}
        currentView={view}
        onNavigate={setView}
      />

      {statusMessage ? (
        <div className="kakumart-status" role="status" aria-live="polite">
          {statusMessage}
        </div>
      ) : null}

      <main className="kakumart-main">
        {view === 'shop' ? (
          <section aria-label="Product Catalogue">
            <div className="kakumart-grid">
              {PRODUCTS.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={handleAdd} />
              ))}
            </div>
          </section>
        ) : null}

        {view === 'cart' ? (
          <CartTable
            lines={lines}
            total={total}
            onIncrement={(id) => dispatch({ type: 'INCREMENT', id })}
            onDecrement={(id) => dispatch({ type: 'DECREMENT', id })}
            onRemove={(id) => dispatch({ type: 'REMOVE', id })}
            onContinue={() => setView('shop')}
            onCheckout={() => setView('checkout')}
          />
        ) : null}

        {view === 'checkout' ? (
          <Checkout
            lines={lines}
            total={total}
            isPlacing={isPlacingOrder}
            onPlaceOrder={handlePlaceOrder}
            onBackToCart={() => setView('cart')}
          />
        ) : null}

        {view === 'confirmation' ? (
          <Confirmation
            order={lastOrder}
            onContinue={() => {
              setLastOrder(null);
              setView('shop');
            }}
          />
        ) : null}
      </main>

      <footer className="kakumart-footer">
        <hr className="kakumart-hr" />
        <div className="kakumart-footer-row">
          <span>You are visitor #000187</span>
          <span className="kakumart-badge bevel-raised">Best viewed in Kaku Explorer</span>
        </div>
      </footer>
    </div>
  );
}
