import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useCart } from '@/features/cart/store/cartStore';
import PriceLabel from '@/features/products/components/PriceLabel';
import ProductCard from '@/features/products/components/ProductCard';
import { PRODUCTS, productPath, type Product } from '@/features/products/data/products';
import { SHOP_ORDER } from '@/features/storefront/data/content';
import { PAYMENT_SENTENCE } from '@/shared/config/payments';
import { applyPageSeo } from '@/shared/lib/seo';
import { shopSeo } from '@/shared/seo/pages';
import Button from '@/shared/ui/Button';

const DEVOTIONAL: ReadonlyArray<Product['category']> = ['frame', 'necklace'];
const FILTERS = [
  { id: 'all', label: 'All pieces', test: (_: Product) => true },
  { id: 'devotional', label: 'Devotional', test: (p: Product) => DEVOTIONAL.includes(p.category) },
  { id: 'jewellery', label: 'Festive jewellery', test: (p: Product) => !DEVOTIONAL.includes(p.category) },
  { id: 'under-1000', label: 'Under ₹1,000', test: (p: Product) => p.price !== null && p.price < 1000 },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];
type Sort = 'featured' | 'low' | 'high';

const rank = (id: string) => (SHOP_ORDER.includes(id) ? SHOP_ORDER.indexOf(id) : SHOP_ORDER.length);
/** Pieces without a price always sort last. */
const price = (product: Product, missing: number) => product.price ?? missing;
const SORTS: Record<Sort, (a: Product, b: Product) => number> = {
  featured: (a, b) => rank(a.id) - rank(b.id),
  low: (a, b) => price(a, Infinity) - price(b, Infinity),
  high: (a, b) => price(b, -1) - price(a, -1),
};

/** The lead row is about 900px wide, so only a landscape photograph at least this wide may fill it. */
const LEAD_MIN_WIDTH = 1200;
const canLead = (product: Product) => (product.images[0]?.width ?? 0) >= LEAD_MIN_WIDTH;

/** A wide photograph with the buying details beside it. */
function LeadPiece({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const photo = product.images[0];
  return (
    <article className="shop-lead">
      <a href={productPath(product)} className="shop-lead__photo" tabIndex={-1} aria-hidden="true">
        <img src={photo.fallbackSrc ?? photo.src} width={photo.width} height={photo.height} alt="" fetchPriority="high" />
      </a>
      <div>
        <p className="scene-body">{product.categoryLabel}</p>
        <h2 className="ed-h2 mt-1">
          <a
            href={productPath(product)}
            className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-[250ms] hover:decoration-current"
          >
            {product.name}
          </a>
        </h2>
        <p className="scene-body mt-3 max-w-md text-lg leading-relaxed">{product.shortDescription}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <PriceLabel price={product.price} className="text-2xl font-semibold" />
          <Button
            size="lg"
            disabled={product.price === null || product.isPlaceholder}
            onClick={() => addToCart(product, true)}
            aria-label={`Add ${product.name} to bag`}
          >
            Add to bag
          </Button>
        </div>
      </div>
    </article>
  );
}

/** Every piece on one page, with a filter by kind or budget and a price sort. */
export default function ShopPage() {
  const [filter, setFilter] = useState<FilterId>('all');
  const [sort, setSort] = useState<Sort>('featured');

  useEffect(() => {
    applyPageSeo(shopSeo());
    window.scrollTo(0, 0);
  }, []);

  const visible = useMemo(
    () => PRODUCTS.filter(FILTERS.find((item) => item.id === filter)!.test).sort(SORTS[sort]),
    [filter, sort],
  );
  // Three to a row. When that would leave one piece alone, the first one leads in a wide row of its own; if its
  // photograph is too small to lead, the rows hold four instead.
  const oneOver = visible.length > 3 && visible.length % 3 === 1;
  const lead = oneOver && canLead(visible[0]) ? visible[0] : undefined;
  const rest = lead ? visible.slice(1) : visible;
  const columns = oneOver && !lead ? 4 : 3;

  return (
    <main id="main-content" tabIndex={-1} className="scene scene-canvas focus:outline-none">
      <div className="page-container-wide pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="grid items-end gap-x-10 gap-y-4 lg:grid-cols-[1fr_auto]">
          <h1 className="ed-display">The collection</h1>
          <p className="scene-body max-w-sm text-lg leading-relaxed lg:pb-2">{PAYMENT_SENTENCE}</p>
        </div>

        <div className="rule-line mt-8 flex flex-col gap-4 pt-5 md:mt-10 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter pieces"
            className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
          >
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className="chip shrink-0 whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-5">
            <p className="scene-body" role="status" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'piece' : 'pieces'}
            </p>
            <label className="flex items-center gap-2.5 whitespace-nowrap font-semibold">
              Sort by
              <select className="field w-auto font-normal" value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
                <option value="featured">Featured</option>
                <option value="low">Price, low to high</option>
                <option value="high">Price, high to low</option>
              </select>
            </label>
          </div>
        </div>

        {lead && (
          <div className="mt-8 md:mt-10">
            <LeadPiece product={lead} />
          </div>
        )}
        <ul className="shop-grid mt-8 md:mt-12" style={{ '--cols': columns } as CSSProperties}>
          {rest.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} showCategory />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
