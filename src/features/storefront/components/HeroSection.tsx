import { useState } from 'react';
import { getProductById, productPath } from '@/features/products/data/products';
import { buttonClasses } from '@/shared/ui/Button';
import { formatINR } from '@/shared/lib/money';
import { ArrowRightIcon, MinusIcon, PlusIcon } from '@/shared/ui/icons';
import { HERO } from '../data/content';
import Assurances from './Assurances';

/** First screen: what Silveram sells, the Shiv Locket in its arched mount, and how ordering works. */
export default function HeroSection() {
  const product = getProductById(HERO.productId);
  const [detail, setDetail] = useState(false);
  if (!product) return null;

  return (
    <section id="home" aria-labelledby="hero-heading" className="hero scene scene-deep">
      <div className="hero__inner page-container-wide">
        <div>
          <h1 id="hero-heading" className="hero__title">
            Wear your
            <br />
            devotion.
          </h1>
          <p className="hero__text">{HERO.description}</p>
          <div className="hero__actions">
            <a href="/shop" className={buttonClasses('inverse', 'lg')}>
              Shop the collection <ArrowRightIcon size={20} />
            </a>
            <a href="/#gifting" className="hero-link inline-flex min-h-11 items-center font-semibold">
              Find a gift
            </a>
          </div>
        </div>

        <div>
          <div className="mount">
            <span className="mount__line" aria-hidden="true" />
            <span className="mount__star" aria-hidden="true">
              ✧
            </span>
            <div className="mount__window" data-detail={detail}>
              <img
                src="/images/edit/shiv-locket-960.webp"
                srcSet="/images/edit/shiv-locket-480.webp 480w, /images/edit/shiv-locket-960.webp 960w, /images/edit/shiv-locket-1440.webp 1440w"
                sizes="(min-width: 1024px) 50vw, 100vw"
                width={1536}
                height={1024}
                fetchPriority="high"
                alt={product.images[0].alt}
              />
              <button type="button" className="mount__zoom" aria-pressed={detail} aria-label="Show locket detail" onClick={() => setDetail(!detail)}>
                {detail ? <MinusIcon size={16} weight="bold" /> : <PlusIcon size={16} weight="bold" />}
                {detail ? 'Full piece' : 'Closer look'}
              </button>
            </div>
          </div>
          <div className="mount__caption">
            <a href={productPath(product)} className="hero-link inline-flex min-h-11 items-center gap-2 text-lg font-semibold">
              {product.name} <ArrowRightIcon size={18} />
            </a>
            {product.price !== null && <span className="text-lg tabular-nums">{formatINR(product.price)}</span>}
          </div>
        </div>
      </div>
      <Assurances />
    </section>
  );
}
