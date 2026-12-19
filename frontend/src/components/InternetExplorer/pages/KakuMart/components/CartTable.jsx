import { formatPrice } from '../formatPrice';
import { MAX_QTY } from '../cartReducer';

export function CartTable({
  lines,
  total,
  onIncrement,
  onDecrement,
  onRemove,
  onContinue,
  onCheckout,
}) {
  if (lines.length === 0) {
    return (
      <section className="kakumart-empty">
        <p className="kakumart-empty-msg">
          Your cart is emptier than a 1998 hard drive.
        </p>
        <button type="button" className="retro-button" onClick={onContinue}>
          Continue Shopping
        </button>
      </section>
    );
  }

  return (
    <section>
      <h2 className="kakumart-section-title">Your Shopping Cart</h2>
      <div className="kakumart-table-wrap">
        <table className="kakumart-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Unit Price</th>
              <th>Qty</th>
              <th>Line Total</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {lines.map(({ id, product, qty, lineTotal }) => (
              <tr key={id}>
                <td>{product.name}</td>
                <td className="kakumart-price">{formatPrice(product.price)}</td>
                <td>
                  <div className="kakumart-qty-controls">
                    <button
                      type="button"
                      className="retro-button kakumart-qty-btn"
                      aria-label={`Decrease quantity of ${product.name}`}
                      onClick={() => onDecrement(id)}
                    >
                      -
                    </button>
                    <span className="kakumart-qty-val">{qty}</span>
                    <button
                      type="button"
                      className="retro-button kakumart-qty-btn"
                      aria-label={`Increase quantity of ${product.name}`}
                      disabled={qty >= MAX_QTY}
                      onClick={() => onIncrement(id)}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="kakumart-price">{formatPrice(lineTotal)}</td>
                <td>
                  <button
                    type="button"
                    className="retro-button kakumart-remove-btn"
                    onClick={() => onRemove(id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="kakumart-cart-footer">
        <div className="kakumart-grand-total">
          Grand Total: <span className="kakumart-price">{formatPrice(total)}</span>
        </div>
        <div className="kakumart-cart-actions">
          <button type="button" className="retro-button" onClick={onContinue}>
            Continue Shopping
          </button>
          <button
            type="button"
            className="retro-button"
            disabled={lines.length === 0}
            onClick={onCheckout}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </section>
  );
}
