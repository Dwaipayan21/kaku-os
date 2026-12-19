import { formatPrice } from '../formatPrice';

export function Confirmation({ order, onContinue }) {
  if (!order) return null;

  return (
    <section className="kakumart-confirmation">
      <h2 className="kakumart-section-title">Thank you for your order!</h2>
      <p className="kakumart-order-id">
        Order Number: <strong>{order.id}</strong>
      </p>

      <div className="kakumart-checkout-box bevel-sunken">
        <ul className="kakumart-summary-list">
          {order.lines.map(({ id, product, qty, lineTotal }) => (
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
          <span>Total Paid (Pretend)</span>
          <span className="kakumart-price">{formatPrice(order.total)}</span>
        </div>
      </div>

      <button type="button" className="retro-button" onClick={onContinue}>
        Continue Shopping
      </button>
    </section>
  );
}
