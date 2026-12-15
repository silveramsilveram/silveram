import type { ReactNode } from 'react';
import { useCart } from '@/features/cart/store/cartStore';
import { getProductById } from '@/features/products/data/products';
import { formatINR } from '@/shared/lib/money';
import ImageSlot from '@/shared/ui/ImageSlot';
import { CheckIcon } from '@/shared/ui/icons';

const STEPS = ['Bag', 'Details', 'Payment', 'Confirmation'] as const;

/** Progress indicator shown on every checkout page. `current` is 0-based (0 = Bag). */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold" aria-label="Checkout progress">
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-center gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.8125rem] ${
                done || active ? 'bg-brand-primary text-surface-primary' : 'bg-surface-secondary text-text-muted'
              }`}
            >
              {done ? <CheckIcon size={14} /> : index + 1}
            </span>
            <span className={active ? 'text-brand-primary' : `max-sm:sr-only ${done ? 'text-text-secondary' : 'text-text-muted'}`}>{label}</span>
            {index < STEPS.length - 1 && <span className="block h-px w-4 bg-border-strong sm:w-6" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

/** Page frame shared by the Details and Payment pages: heading, steps, content and order summary. */
function SummaryBody() {
  const { cart, subtotal } = useCart();
  return (
    <>
      <ul className="divide-y divide-border">
        {cart.map((item) => (
          <li key={item.id} className="flex gap-4 py-4">
            <div className="relative">
              <ImageSlot src={getProductById(item.id)?.cardImage ?? item.image} fallbackSrc={item.image} alt={item.imageAlt ?? item.name} width={1} height={1} placeholderLabel="" className="w-16 shrink-0 rounded-[var(--radius-media)]" sizes="64px" />
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-xs font-semibold text-surface-primary">
                {item.quantity}
              </span>
            </div>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
              <span className="font-semibold">{item.name}</span>
              <span className="tabular-nums">{formatINR(item.price * item.quantity)}</span>
            </div>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-2 border-t border-border pt-4">
        <div className="flex justify-between">
          <dt className="text-text-secondary">Subtotal</dt>
          <dd className="tabular-nums">{formatINR(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-text-secondary">Delivery charges</dt>
          <dd>None added</dd>
        </div>
        <div className="flex justify-between pt-2 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums text-brand-primary">{formatINR(subtotal)}</dd>
        </div>
      </dl>
      <p className="type-caption mt-4 text-text-muted">The final amount is confirmed by Silveram when the order is placed.</p>
      <a href="/cart" className="mt-3 inline-block min-h-11 text-sm leading-[2.75rem] text-text-secondary underline underline-offset-4 hover:text-text-primary">
        Edit bag
      </a>
    </>
  );
}

/** Page frame shared by the Details and Payment pages: heading, steps, content and order summary. */
export function CheckoutFrame({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  const { subtotal } = useCart();
  return (
    <main id="main-content" tabIndex={-1} className="scene scene-canvas focus:outline-none">
      <div className="page-container-wide pb-20 pt-8 md:pb-28 md:pt-12">
        <CheckoutSteps current={step} />
        <h1 className="ed-h1">{title}</h1>

        <details className="panel group mt-6 lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium">
            <span>Show order summary</span>
            <span className="font-semibold tabular-nums text-brand-primary">{formatINR(subtotal)}</span>
          </summary>
          <div className="border-t border-border px-4 pb-4">
            <SummaryBody />
          </div>
        </details>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,44rem)_24rem] lg:justify-between lg:gap-16">
          <div>{children}</div>
          <aside aria-label="Order summary" className="panel hidden h-fit p-7 lg:sticky lg:top-24 lg:block">
            <h2 className="ed-h3 mb-3">Order summary</h2>
            <SummaryBody />
          </aside>
        </div>
      </div>
    </main>
  );
}
