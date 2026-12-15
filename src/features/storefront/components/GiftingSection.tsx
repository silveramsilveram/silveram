import { useRef } from 'react';
import { useInViewOnce } from '@/shared/hooks/useInViewOnce';
import ProductMedia from '@/features/products/components/ProductMedia';
import { getProductById, productPath } from '@/features/products/data/products';
import { WhatsAppButton, buildGeneralMessage } from '@/features/whatsapp';
import { buttonClasses } from '@/shared/ui/Button';
import { ArrowRightIcon } from '@/shared/ui/icons';
import { GIFTING } from '../data/content';

/**
 * Gifting scene on midnight navy: three rounded photographs, each linking to its piece. Gift presentation is
 * handled by asking the store (WhatsApp is for questions only), so no packaging is promised here.
 */
export default function GiftingSection() {
  const heading = useRef<HTMLDivElement>(null);
  const { armed, seen } = useInViewOnce(heading);
  return (
    <section data-draw={armed && !seen} id="gifting" aria-labelledby="gifting-heading" className="gifting-wrap scene scene-deep py-16 md:py-24">
      <div className="page-container-wide">
        <div ref={heading} className="pt-6 text-center">
          <svg className="gift-ribbon" viewBox="0 0 720 100" fill="none" aria-hidden="true">
            <path pathLength="1" d="M4 76 C105 76 156 24 236 49 S336 84 360 54 C331 60 294 33 304 19 C316 2 351 28 360 54 C368 22 401 3 413 17 C427 34 386 64 360 54 C342 68 337 83 320 93 M360 54 C378 68 386 86 403 90 M360 54 C429 15 475 76 547 66 S646 37 716 45" />
          </svg>
          <h2 id="gifting-heading" className="ed-h1 mx-auto max-w-3xl">
            {GIFTING.heading}
          </h2>
          <p className="scene-body mx-auto mt-5 max-w-2xl font-sans text-lg leading-relaxed">{GIFTING.description}</p>
        </div>

        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
          {GIFTING.tiles.map(({ productId, imageIndex }, index) => {
            const product = getProductById(productId);
            if (!product) return null;
            return (
              <li key={product.id} className={index === 1 ? 'md:mt-10' : ''}>
                <a href={productPath(product)} className="group block">
                  <div className="media-zoom">
                    <ProductMedia
                      product={product}
                      imageIndex={imageIndex}
                      allowFilm={false}
                      ratio="1 / 1"
                      sizes="(min-width: 768px) 400px, 90vw"
                    />
                  </div>
                  <span className="mt-5 inline-flex min-h-11 items-center gap-2 font-sans text-lg font-semibold underline decoration-accent-silver underline-offset-4 transition-colors duration-[250ms] group-hover:decoration-current">
                    Gift the {product.name}
                    <ArrowRightIcon size={18} className="transition-transform duration-[250ms] group-hover:translate-x-1" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <WhatsAppButton message={buildGeneralMessage()} variant="inverse" size="lg">
            Ask about gift presentation
          </WhatsAppButton>
          <a href="/shop" className={buttonClasses('outline-inverse', 'lg')}>
            Shop all pieces
          </a>
        </div>
      </div>
    </section>
  );
}
