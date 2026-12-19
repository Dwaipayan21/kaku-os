import { formatPrice } from '../formatPrice';
import { ProductArt } from '../ProductArt';

export function ProductCard({ product, onAdd }) {
  return (
    <article className="kakumart-card">
      <div className="kakumart-card-art">
        <ProductArt art={product.art} size={52} />
      </div>
      <h2 className="kakumart-card-title">{product.name}</h2>
      <div className="kakumart-card-price kakumart-price">{formatPrice(product.price)}</div>
      <p className="kakumart-card-blurb">{product.blurb}</p>
      <button
        type="button"
        className="retro-button kakumart-card-btn"
        onClick={() => onAdd(product)}
      >
        Add to Cart
      </button>
    </article>
  );
}
