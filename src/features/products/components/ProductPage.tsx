import { useEffect, useRef, useState } from 'react';
import Button, { buttonClasses } from '@/shared/ui/Button';
import { MinusIcon, MoneyIcon, PlusIcon, StorefrontIcon, UserIcon } from '@/shared/ui/icons';
import ProductCard from './ProductCard';
import { MAX_ITEM_QUANTITY, useCart } from '@/features/cart/store/cartStore';
import { WhatsAppButton, buildProductMessage } from '@/features/whatsapp';
import { PAYMENT_SENTENCE } from '@/shared/config/payments';
import { SITE } from '@/shared/config/site';
import { applyPageSeo } from '@/shared/lib/seo';
import { productSeo } from '@/shared/seo/pages';
import { PRODUCTS, getProductBySlug, type Product } from '../data/products';
import ProductGallery from './ProductGallery';
import PriceLabel from './PriceLabel';
import { navigate } from '@/shared/routing/router';

interface ProductPageProps {
  slug: string;
}

function specRows(product: Product): Array<[string, string]> {
  const rows: Array<[string, string | undefined]> = [
    ['Material', product.material],
    ['Silver purity', product.purity],
    ['Weight', product.weight],
    ['Dimensions', product.dimensions],
    ['Available sizes', product.sizes?.length ? product.sizes.join(', ') : undefined],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1]));
}

export default function ProductPage({ slug }: ProductPageProps) {
  const product = getProductBySlug(slug);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [showBuyBar, setShowBuyBar] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Phones and tablets: once the buying buttons have scrolled off the top, keep price and "Add to bag" in reach.
  useEffect(() => {
    const node = actionsRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    // The margin counts everything below the screen as visible, so the bar also goes away after a jump to the top.
    const observer = new IntersectionObserver(([entry]) => setShowBuyBar(!entry.isIntersecting), {
      rootMargin: '0px 0px 100000px 0px',
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [product]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    applyPageSeo(
      product
        ? productSeo(product)
        : { title: `Piece not found | ${SITE.name}`, description: 'This piece could not be found.', noindex: true, jsonLd: [] },
    );
  }, [product]);

  if (!product) {
    return (
      <main id="main-content" tabIndex={-1} className="scene scene-canvas focus:outline-none">
        <div className="page-container-wide pb-24 pt-12 md:pt-16">
          <h1 className="ed-display max-w-[14ch]">We couldn’t find that piece.</h1>
          <a href="/shop" className={buttonClasses('primary', 'lg', 'mt-8')}>
            View the collection
          </a>
        </div>
      </main>
    );
  }

  const specs = specRows(product);
  const canBuy = product.price !== null && !product.isPlaceholder;
  // The same kind of piece first, then the rest of the collection.
  const others = PRODUCTS.filter((item) => item.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 3);

  return (
    <main id="main-content" tabIndex={-1} className="scene scene-canvas focus:outline-none">
      <div className="page-container-wide pb-16 pt-4 md:pb-24 md:pt-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-[0.9375rem] text-text-secondary md:mb-5">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <a href="/" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Home</a>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <a href="/shop" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Shop</a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-brand-primary">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <ProductGallery product={product} />
          </div>

          <div className="lg:col-span-5 lg:pl-8 xl:pl-12">
            <p className="scene-body">{product.categoryLabel}</p>
            <h1 className="ed-h1 mt-1">{product.name}</h1>
            <PriceLabel price={product.price} className="mt-4 block text-[1.75rem] font-semibold leading-none" />
            {product.shortDescription && <p className="scene-body mt-5 text-lg leading-relaxed">{product.shortDescription}</p>}
            {product.isPlaceholder && (
              <p className="scene-body mt-5 leading-relaxed">Full details, photography and pricing for this piece are coming soon.</p>
            )}

            <div ref={actionsRef} className="mt-7 space-y-3">
              <div className="flex gap-3">
                <div role="group" aria-label="Quantity" className="flex shrink-0 items-center rounded-full border border-text-muted">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-[3.125rem] w-11 items-center justify-center rounded-l-full disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon size={14} />
                  </button>
                  <output className="w-7 text-center font-semibold tabular-nums" aria-live="polite">
                    {quantity}
                  </output>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(MAX_ITEM_QUANTITY, q + 1))}
                    disabled={quantity >= MAX_ITEM_QUANTITY}
                    className="flex h-[3.125rem] w-11 items-center justify-center rounded-r-full disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon size={14} />
                  </button>
                </div>
                <Button size="lg" className="min-w-0 flex-1" disabled={!canBuy} onClick={() => addToCart(product, true, quantity)}>
                  {canBuy ? 'Add to bag' : 'Price on request'}
                </Button>
              </div>
              {canBuy && (
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    addToCart(product, false, quantity);
                    navigate('/checkout');
                  }}
                >
                  Buy now
                </Button>
              )}
            </div>

            <ul className="facts rule-line mt-7 pt-3">
              <li>
                <MoneyIcon size={22} weight="light" /> {PAYMENT_SENTENCE}
              </li>
              <li>
                <UserIcon size={22} weight="light" /> Order as a guest. We email your confirmation.
              </li>
              <li>
                <StorefrontIcon size={22} weight="light" /> Sold by our jewellery shop in {SITE.address.locality}, {SITE.address.region}.
              </li>
            </ul>
            <WhatsAppButton message={buildProductMessage(product)} variant="text" className="mt-2">
              Ask about this piece
            </WhatsAppButton>

            <div className="mt-6">
              {product.description && product.description !== product.shortDescription && (
                <details className="disclosure" open>
                  <summary>About this piece</summary>
                  <p className="scene-body pb-6 leading-relaxed">{product.description}</p>
                </details>
              )}
              <details className="disclosure">
                <summary>Material and details</summary>
                <div className="pb-6">
                  {specs.length > 0 && (
                    <dl className="mb-4 space-y-2">
                      {specs.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[9rem_1fr] gap-4">
                          <dt className="text-text-muted">{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {!product.material && !product.purity && (
                    <p className="scene-body leading-relaxed">
                      The material and purity of this piece have not been verified for this listing. If you need them, or its weight or size, please
                      message us before you buy.{' '}
                      <a href="/policy/hallmarking" className="underline underline-offset-4">
                        About purity and hallmarking
                      </a>
                    </p>
                  )}
                </div>
              </details>
              {product.care && product.care.length > 0 && (
                <details className="disclosure">
                  <summary>Care</summary>
                  <ul className="scene-body list-disc space-y-1 pb-6 pl-5 leading-relaxed">
                    {product.care.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </details>
              )}
              <details className="disclosure">
                <summary>Delivery</summary>
                <p className="scene-body pb-6 leading-relaxed">
                  {product.deliveryInfo ?? 'We deliver to addresses in India. Timelines and charges are shown before you pay.'}{' '}
                  <a href="/policy/shipping" className="underline underline-offset-4">
                    Shipping policy
                  </a>
                </p>
              </details>
              <details className="disclosure">
                <summary>Returns and refunds</summary>
                <p className="scene-body pb-6 leading-relaxed">
                  {product.returnInfo ??
                    'We do not refund for a change of mind. If a piece is defective, damaged, wrong or not as described, tell us and we will resolve it as the law provides. Your legal rights are not affected.'}{' '}
                  <a href="/policy/returns" className="underline underline-offset-4">
                    Return and refund policy
                  </a>
                </p>
              </details>
            </div>
          </div>
        </div>

        <section aria-labelledby="more-heading" className="rule-line mt-16 pt-10 md:mt-24 md:pt-14">
          <div className="mb-8 flex items-end justify-between gap-6">
            <h2 id="more-heading" className="ed-h2">
              More from the collection
            </h2>
            <a href="/shop" className="nav-link shrink-0 font-semibold">
              Shop all
            </a>
          </div>
          <ul className="shop-grid shop-grid--three">
            {others.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} showCategory />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {canBuy && showBuyBar && (
        <div className="buy-bar">
          <div className="min-w-0">
            <p className="truncate text-sm text-text-secondary">{product.name}</p>
            <PriceLabel price={product.price} className="text-lg font-semibold leading-tight" />
          </div>
          <Button size="lg" className="max-w-56 flex-1" onClick={() => addToCart(product, true, quantity)}>
            Add to bag
          </Button>
        </div>
      )}
    </main>
  );
}
