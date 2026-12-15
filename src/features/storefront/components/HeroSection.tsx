import { useState } from 'react';
import { getProductById, productPath } from '@/features/products/data/products';
import { formatINR } from '@/shared/lib/money';
import { ArrowRightIcon } from '@/shared/ui/icons';
import './collection-edit.css';

export default function HeroSection() {
  const product = getProductById('product-5');
  const [detail, setDetail] = useState(false);
  if (!product) return null;

  return (
    <section id="home" aria-labelledby="hero-heading" className="locket-cover">
      <div className="cover-inner">
        <div className="cover-copy">
          <h1 id="hero-heading">Wear your<br />devotion.</h1>
          <p>A crescent moon, a trishul, a face in profile. Take a closer look at the Shiv Locket.</p>
          <div className="cover-actions"><a className="cover-shop" href="/shop">Shop the collection <ArrowRightIcon size={20} /></a>
            <a className="cover-gifting" href="/#gifting">Gifting ideas</a>
          </div>
        </div>
        <figure className="cover-piece">
          <div className="locket-mount">
            <svg className="mount-engraving" viewBox="0 0 600 400" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path pathLength="1" d="M288 8 C130 10 8 40 8 98 V392 H592 V98 C592 40 470 10 312 8" />
            </svg>
            <span className="mount-star" aria-hidden="true">✧</span>
          <div className="cover-window" data-detail={detail}>
            <img src="/images/edit/shiv-locket-960.webp"
              srcSet="/images/edit/shiv-locket-480.webp 480w, /images/edit/shiv-locket-960.webp 960w, /images/edit/shiv-locket-1440.webp 1440w"
              sizes="(min-width: 900px) 55vw, 100vw" width={1536} height={1024}
              fetchPriority="high" alt={product.images[0].alt} />
            <button type="button" className="cover-zoom" aria-pressed={detail} aria-label="Show locket detail" onClick={() => setDetail(!detail)}>
              <span aria-hidden="true">{detail ? '−' : '+'}</span> {detail ? 'Full piece' : 'Closer look'}
            </button>
          </div>
          </div>
          <figcaption><a href={productPath(product)}>{product.name} <ArrowRightIcon size={18} /></a>
            {product.price !== null && <span>{formatINR(product.price)}</span>}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
