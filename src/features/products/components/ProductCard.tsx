import { useCart } from '@/features/cart/store/cartStore';
import ImageSlot from '@/shared/ui/ImageSlot';
import { PlusIcon } from '@/shared/ui/icons';
import { productPath, type Product } from '../data/products';
import PriceLabel from './PriceLabel';

interface ProductCardProps {
  product: Product;
  /** Portrait photograph for the large card on the home page. */
  leadImage?: string;
  /** Adds the kind of piece under the name (shop and related pieces). */
  showCategory?: boolean;
  sizes?: string;
  priority?: boolean;
}

/**
 * The one product card, used on the home page, shop, product page, empty bag and 404: a square photograph, the
 * name, the price and one action. The name is the link a screen reader hears; the photograph repeats it for pointers.
 */
export default function ProductCard({ product, leadImage, showCategory = false, sizes = '(min-width: 1024px) 30vw, 50vw', priority = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const photo = product.images[0];
  const href = productPath(product);

  return (
    <article className="piece">
      <a href={href} className="piece__photo" tabIndex={-1} aria-hidden="true">
        <ImageSlot
          src={leadImage ?? product.cardImage ?? photo?.src}
          fallbackSrc={photo?.fallbackSrc ?? photo?.src}
          alt=""
          width={leadImage ? 800 : 720}
          height={leadImage ? 1000 : 720}
          ratio={leadImage ? '1 / 1' : undefined}
          sizes={sizes}
          priority={priority}
        />
      </a>
      <div className="pt-3.5">
        <h3 className="piece__name">
          <a href={href}>{product.name}</a>
        </h3>
        {showCategory && <p className="scene-body mt-0.5 text-[0.9375rem]">{product.categoryLabel}</p>}
        <div className="piece__row">
          <PriceLabel price={product.price} className="text-[1.0625rem] font-semibold tabular-nums" />
          <button
            type="button"
            className="piece__add"
            disabled={product.price === null || product.isPlaceholder}
            onClick={() => addToCart(product, true)}
            aria-label={`Add ${product.name} to bag`}
          >
            <PlusIcon size={16} weight="bold" /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
