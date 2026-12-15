import ProductCard from '@/features/products/components/ProductCard';
import { PRODUCTS, getProductById } from '@/features/products/data/products';
import { ArrowRightIcon } from '@/shared/ui/icons';
import { LINEUP } from '../data/content';

/** The whole collection on the home page: one portrait lead, then every other piece in two even rows. */
export default function ProductLineup() {
  const lead = getProductById(LINEUP.lead.productId);
  const others = PRODUCTS.filter((product) => product.id !== lead?.id);

  return (
    <section id="collection" aria-labelledby="collection-heading" className="scene scene-canvas py-16 md:py-24">
      <div className="page-container-wide">
        <div className="mb-8 flex items-end justify-between gap-6 md:mb-12">
          <h2 id="collection-heading" className="ed-h1">
            {LINEUP.heading}
          </h2>
          <a href="/shop" className="nav-link shrink-0 gap-2 font-semibold">
            Shop all {PRODUCTS.length} <ArrowRightIcon size={18} />
          </a>
        </div>
        <ul className="collection-grid">
          {lead && (
            <li className="is-lead">
              <ProductCard product={lead} leadImage={LINEUP.lead.image} sizes="(min-width: 1024px) 40vw, 100vw" />
            </li>
          )}
          {others.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} sizes="(min-width: 1024px) 20vw, 50vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
