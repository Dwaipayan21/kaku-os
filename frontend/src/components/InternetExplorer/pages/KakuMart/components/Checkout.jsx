import { formatPrice } from '../formatPrice';

export function Checkout({ lines, total, isPlacing, onPlaceOrder, onBackToCart }) {
  if (lines.length === 0) {
    return (
      <section className="kakumart-empty">
        <p className="kakumart-empty-msg">
          Nothing to check out. Add some retro hardware first.
        </p>
        <button type="button" className="retro-button" onClick={onBackToCart}>
          Back to Cart
        </button>
      </section>
    );
  }

  return (
    <section>
      <h2 className="kakumart-section-title">Order Summary (Simulated Checkout)</h2>
      <div className="kakumart-checkout-box bevel-sunken">
        <ul className="kakumart-summary-list">
          {lines.map(({ id, product, qty, lineTotal }) => (
            <li key={id} className="kakumart-summary-row">
              <span>
                {product.name} × {qty}
              </span>
              <span className="kakumart-price">{formatPrice(lineTotal)}</span>
            </li>
          ))}
        </ul>
        <hr className="kakumart-hr" />
        <div className="kakumart-summary-total">
          <span>Total Due</span>
          <span className="kakumart-price">{formatPrice(total)}</span>
        </div>
        <p className="kakumart-checkout-note">
          Delivery: straight to your desktop. Payment: pretend.
        </p>
      </div>

      <div className="kakumart-cart-actions">
        <button
          type="button"
          className="retro-button"
          disabled={isPlacing}
          onClick={onBackToCart}
        >
          Back to Cart
        </button>
        <button
          type="button"
          className="retro-button"
          disabled={isPlacing}
          onClick={onPlaceOrder}
        >
          {isPlacing ? 'Processing...' : 'Place Order'}
        </button>
      </div>
    </section>
  );
}
