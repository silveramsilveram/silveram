import { useEffect, useState } from 'react';
import Button, { buttonClasses } from '@/shared/ui/Button';
import { MinusIcon, PlusIcon } from '@/shared/ui/icons';
import ProductCard from './ProductCard';
import { MAX_ITEM_QUANTITY, useCart } from '@/features/cart/store/cartStore';
import { WhatsAppButton, buildProductMessage } from '@/features/whatsapp';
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
      <main id="main-content" tabIndex={-1} className="page-container section-pad focus:outline-none">
        <h1 className="type-h1">We couldn’t find that piece.</h1>
        <a href="/shop" className={buttonClasses('primary', 'lg', 'mt-8')}>
          View the collection
        </a>
      </main>
    );
  }

  const specs = specRows(product);
  const others = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 3);
  const canBuy = product.price !== null && !product.isPlaceholder;

  return (
    <main id="main-content" tabIndex={-1} className="scene scene-canvas piece-edit focus:outline-none">
      <div className="page-container-wide pb-16 pt-6 md:pb-24 md:pt-10">
        <nav aria-label="Breadcrumb" className="type-caption mb-6 text-text-secondary">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li><a href="/" className="inline-flex min-h-11 items-center hover:text-text-primary hover:underline">Home</a></li>
            <li aria-hidden="true">/</li>
            <li><a href="/shop" className="inline-flex min-h-11 items-center hover:text-text-primary hover:underline">Shop</a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-text-primary">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="piece-gallery lg:col-span-6"><ProductGallery product={product} /></div>

          <div className="lg:col-span-5 lg:col-start-7 lg:pt-2">
            <h1 className="ed-h1">{product.name}</h1>
            <PriceLabel price={product.price} className="mt-3 block font-sans text-2xl font-semibold tabular-nums text-brand-primary" />

            {product.shortDescription && (
              <p className="type-body-lg mt-5 text-text-secondary">{product.shortDescription}</p>
            )}
            {product.isPlaceholder && (
              <p className="type-body mt-5 border-l-2 border-accent-silver pl-4 text-text-secondary">
                Full details, photography and pricing for this piece are coming soon.
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <span id="qty-label" className="font-sans text-sm text-text-secondary">Quantity</span>
                <div role="group" aria-labelledby="qty-label" className="flex items-center rounded-[var(--radius-field)] border border-text-muted bg-surface-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-text-secondary hover:bg-surface-secondary disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon size={14} />
                  </button>
                  <output className="w-10 text-center text-sm font-medium tabular-nums" aria-live="polite">{quantity}</output>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(MAX_ITEM_QUANTITY, q + 1))}
                    disabled={quantity >= MAX_ITEM_QUANTITY}
                    className="flex h-11 w-11 items-center justify-center text-text-secondary hover:bg-surface-secondary disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon size={14} />
                  </button>
                </div>
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!canBuy}
                onClick={() => addToCart(product, true, quantity)}
              >
                Add to bag
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={!canBuy}
                onClick={() => {
                  addToCart(product, false, quantity);
                  navigate('/checkout');
                }}
              >
                Buy now
              </Button>
              {!canBuy && (
                <p className="type-caption text-text-muted">This piece can be added to the bag once a price is set.</p>
              )}
              <p className="type-caption text-text-muted">
                Cash on delivery available across India. UPI and card payments coming soon.
              </p>
              <WhatsAppButton message={buildProductMessage(product)} variant="text" size="md" className="self-start">
                Have a question? Chat with us
              </WhatsAppButton>
            </div>

            <div className="mt-8">
              {product.description && product.description !== product.shortDescription && <p className="type-body  text-text-secondary">{product.description}</p>}
            {!product.material && !product.purity && (
              <p className="type-caption mt-4 text-text-muted">
                Material and purity details have not been verified for this listing. Please message us on WhatsApp before buying if you need these details. <a href="/policy/hallmarking" className="underline underline-offset-4">About purity and hallmarking</a>.
              </p>
            )}
            </div>

            {specs.length > 0 && (
              <dl className="mt-10 divide-y divide-border border-y border-border">
                {specs.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                    <dt className="font-sans text-sm text-text-muted">{label}</dt>
                    <dd className="type-body">{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 divide-y divide-border border-y border-border">
              {product.care && product.care.length > 0 && (
                <details className="group py-4">
                  <summary className="type-body cursor-pointer list-none font-medium">Care instructions</summary>
                  <ul className="type-body mt-3 list-disc space-y-1 pl-5 text-text-secondary">
                    {product.care.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </details>
              )}
              <details className="group py-4">
                <summary className="type-body cursor-pointer list-none font-medium">Delivery</summary>
                <p className="type-body mt-3 text-text-secondary">
                  {product.deliveryInfo ??
                    'Delivery timelines and charges are shown before you pay.'}{' '}
                  <a href="/policy/shipping" className="underline underline-offset-4">
                    Shipping policy
                  </a>
                </p>
              </details>
              <details className="group py-4">
                <summary className="type-body cursor-pointer list-none font-medium">Returns &amp; refunds</summary>
                <p className="type-body mt-3 text-text-secondary">
                  {product.returnInfo ?? 'We do not refund for a change of mind. Your legal rights are not affected. Read the policy before you order.'}{' '}
                  <a href="/policy/returns" className="underline underline-offset-4">
                    Return &amp; refund policy
                  </a>
                </p>
              </details>
            </div>
          </div>
        </div>

        <section aria-labelledby="more-heading" className="rule-dashed mt-20 pt-10">
          <h2 id="more-heading" className="ed-h3">
            More from the collection
          </h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {others.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
