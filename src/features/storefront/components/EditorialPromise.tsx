import { useRef, type CSSProperties } from 'react';
import { useInViewOnce } from '@/shared/hooks/useInViewOnce';
import { buttonClasses } from '@/shared/ui/Button';
import { PROMISE } from '../data/content';

const step = (index: number) => ({ '--i': index }) as CSSProperties;

/**
 * "Our story": who runs Silveram and how it describes its pieces, beside the frame in its home-temple setting. The
 * two headline lines rise once when the scene comes into view (only when JavaScript runs and motion is allowed).
 */
export default function EditorialPromise() {
  const ref = useRef<HTMLElement>(null);
  const { armed, seen } = useInViewOnce(ref);
  const { image } = PROMISE;

  return (
    <section
      id="story"
      ref={ref}
      aria-labelledby="promise-heading"
      className={`reveal-lines scene scene-blush py-20 md:py-28 ${armed ? 'is-armed' : ''} ${seen ? 'is-seen' : ''}`}
    >
      <div className="page-container-wide story">
        <h2 id="promise-heading" className="story__title">
          <span className="line-reveal ed-display max-w-[14ch]" style={step(0)}>
            <span>{PROMISE.lines[0]}</span>
          </span>
          <span className="line-reveal ed-h2 ed-italic mt-4 max-w-[24ch]" style={step(1)}>
            <span>{PROMISE.accent}</span>
          </span>
        </h2>

        <div className="story__photo">
          <div className="arch" style={{ '--arch-line': 'var(--color-brand-primary)' } as CSSProperties}>
            <span className="arch__window">
              <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
            </span>
          </div>
        </div>

        <div className="story__text">
          <div className="scene-body max-w-xl space-y-4 text-lg leading-relaxed">
            {PROMISE.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a href={PROMISE.cta.href} className={buttonClasses('primary', 'lg', 'mt-9')}>
            {PROMISE.cta.label}
          </a>
        </div>

      </div>
    </section>
  );
}
