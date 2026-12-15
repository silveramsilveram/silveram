import { useRef } from 'react';
import { PRODUCTS, productPath } from '@/features/products/data/products';
import { WhatsAppButton, buildGeneralMessage } from '@/features/whatsapp';
import { useInViewOnce } from '@/shared/hooks/useInViewOnce';
import { formatINR } from '@/shared/lib/money';
import { GIFTING } from '../data/content';

/**
 * Gifts by budget on burgundy: an arched photograph per price range, then every piece in that range with its price.
 * Gift presentation is handled by asking the store (WhatsApp is for questions only), so no packaging is promised here.
 */
export default function GiftingSection() {
  const heading = useRef<HTMLDivElement>(null);
  const { armed, seen } = useInViewOnce(heading);
  const tiers = GIFTING.tiers
    .map((tier) => ({
      ...tier,
      pieces: PRODUCTS.filter(({ price }) => price !== null && price >= tier.from && price < tier.below),
    }))
    .filter((tier) => tier.pieces.length > 0);

  return (
    <section data-draw={armed && !seen} id="gifting" aria-labelledby="gifting-heading" className="scene scene-deep py-16 md:py-24">
      <div className="page-container-wide">
        <div ref={heading} className="text-center">
          <svg className="gift-ribbon" viewBox="0 0 720 100" fill="none" aria-hidden="true">
            <path pathLength="1" d="M4 76 C105 76 156 24 236 49 S336 84 360 54 C331 60 294 33 304 19 C316 2 351 28 360 54 C368 22 401 3 413 17 C427 34 386 64 360 54 C342 68 337 83 320 93 M360 54 C378 68 386 86 403 90 M360 54 C429 15 475 76 547 66 S646 37 716 45" />
          </svg>
          <h2 id="gifting-heading" className="ed-h1 mx-auto mt-4 max-w-3xl">
            {GIFTING.heading}
          </h2>
          <p className="scene-body mx-auto mt-5 max-w-xl text-lg leading-relaxed">{GIFTING.description}</p>
        </div>

        <ul className="mt-16 grid gap-16 md:grid-cols-3 md:gap-8 lg:gap-16">
          {tiers.map((tier) => (
            <li key={tier.title} className="mx-auto w-full max-w-sm md:mx-0 md:max-w-none">
              <div className="px-2.5">
                <a href={`/product/${tier.slug}`} className="arch" tabIndex={-1} aria-hidden="true">
                  <span className="arch__window">
                    <img src={tier.image} width={800} height={1000} alt="" loading="lazy" decoding="async" />
                  </span>
                </a>
              </div>
              <h3 className="ed-h3 mt-9">{tier.title}</h3>
              <ul className="gift-list mt-4">
                {tier.pieces.map((piece) => (
                  <li key={piece.id}>
                    <a href={productPath(piece)}>
                      <span>{piece.name}</span>
                      <span className="tabular-nums">{formatINR(piece.price ?? 0)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-14 text-center">
          <WhatsAppButton message={buildGeneralMessage()} variant="inverse" size="lg">
            Ask about gift presentation
          </WhatsAppButton>
        </div>
      </div>
    </section>
  );
}
