import { useCart } from '@/features/cart/store/cartStore';
import { PRODUCTS, productPath } from '@/features/products/data/products';
import PriceLabel from '@/features/products/components/PriceLabel';
import { ArrowRightIcon } from '@/shared/ui/icons';

const editPhotos = new Set(['silver-frame','silver-kada','peacock-ring','chapka','shiv-locket','adipurush-locket','kurta-pin']);

export default function ProductLineup() {
  const { addToCart } = useCart();
  return <section id="collection" aria-labelledby="collection-heading" className="edit-section">
    <div className="page-container-wide">
      <div className="edit-heading"><h2 id="collection-heading">The collection</h2>
        <a href="/shop">Shop all {PRODUCTS.length} <ArrowRightIcon size={18} /></a>
      </div>
      <ul className="edit-grid">{PRODUCTS.map(product => <li key={product.id} className="edit-item">
        <a href={productPath(product)} className="edit-image" aria-label={'View ' + product.name}>
          <img src={editPhotos.has(product.slug) ? '/images/edit/' + product.slug + '-480.webp' : product.images[0]?.src} alt={product.images[0]?.alt ?? product.name} loading="lazy" decoding="async" width={product.images[0]?.width} height={product.images[0]?.height} />
        </a>
        <div className="edit-info"><div><h3><a href={productPath(product)}>{product.name}</a></h3><PriceLabel price={product.price} /></div>
          <button aria-label={'Add ' + product.name + ' to bag'} disabled={product.price === null || product.isPlaceholder} onClick={() => addToCart(product,true)}>+ Bag</button>
        </div>
      </li>)}</ul>
    </div>
  </section>;
}
