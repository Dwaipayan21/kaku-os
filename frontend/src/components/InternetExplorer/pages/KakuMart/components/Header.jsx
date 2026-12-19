import { formatPrice } from '../formatPrice';

export function Header({ itemCount, total, currentView, onNavigate }) {
  return (
    <header className="kakumart-header">
      <div className="kakumart-brand-row">
        <div>
          <h1 className="kakumart-wordmark">KakuMart</h1>
          <p className="kakumart-tagline">Your Retro Shopping Destination</p>
        </div>
        <div className="kakumart-cart-summary bevel-sunken">
          Cart: {itemCount} {itemCount === 1 ? 'item' : 'items'} -{' '}
          <span className="kakumart-price">{formatPrice(total)}</span>
        </div>
      </div>

      <nav className="kakumart-nav" aria-label="KakuMart Navigation">
        <button
          type="button"
          className={`kakumart-nav-link ${currentView === 'shop' ? 'is-active' : ''}`}
          onClick={() => onNavigate('shop')}
        >
          Home
        </button>
        <span aria-hidden="true">|</span>
        <button
          type="button"
          className={`kakumart-nav-link ${currentView === 'shop' ? 'is-active' : ''}`}
          onClick={() => onNavigate('shop')}
        >
          Products
        </button>
        <span aria-hidden="true">|</span>
        <button
          type="button"
          className={`kakumart-nav-link ${currentView === 'cart' ? 'is-active' : ''}`}
          onClick={() => onNavigate('cart')}
        >
          Cart ({itemCount})
        </button>
        <span aria-hidden="true">|</span>
        <button
          type="button"
          className={`kakumart-nav-link ${currentView === 'checkout' ? 'is-active' : ''}`}
          onClick={() => onNavigate('checkout')}
        >
          Checkout
        </button>
      </nav>
      <hr className="kakumart-hr" />
    </header>
  );
}
