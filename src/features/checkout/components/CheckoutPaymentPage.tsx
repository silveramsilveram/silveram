import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '@/features/auth/store/authStore';
import { useCart } from '@/features/cart/store/cartStore';
import { clearCheckoutRequest, getCheckoutRequestId, rememberGuestOrder, saveLastOrder } from '@/features/orders/storage';
import type { Order } from '@/features/orders/types';
import { orderPath, navigate } from '@/shared/routing/router';
import { ApiError, apiRequest, isCashfreeEnabled, isCheckoutEnabled, isCodEnabled, isTestPaymentEnabled } from '@/shared/lib/api';
import { formatINR } from '@/shared/lib/money';
import { setPageMeta } from '@/shared/lib/seo';
import Button, { buttonClasses } from '@/shared/ui/Button';
import { useCheckout } from '../context/CheckoutContext';
import { openCashfreeCheckout } from '../lib/cashfree';
import { CheckoutFrame } from './CheckoutLayout';
import {
  DECLINE_CARD,
  DECLINE_UPI,
  SUCCESS_CARD,
  SUCCESS_UPI,
  TestCardPanel,
  TestUpiPanel,
  validateTestCard,
  validateTestUpi,
  type TestCard,
} from './TestCardPanel';

type PayOption = 'cod' | 'upi' | 'card' | 'cashfree';

interface OrderResponse {
  order: Order;
  orderId: string;
  amountInPaise: number;
  currency: 'INR';
  status: string;
  cashfreePaymentSessionId?: string;
  cashfreeMode?: 'sandbox' | 'production';
}

/** Online payment (UPI / cards) is not approved yet: it shows as "Coming soon" until a gateway is switched on. */
const onlineAvailable = isCashfreeEnabled || isTestPaymentEnabled;

/** Checkout page 2 of 2: choose how to pay. Cash on delivery is primary; online payment shows when Cashfree is on. */
export default function CheckoutPaymentPage() {
  const { user } = useAuth();
  const { cart, subtotal, clearCart } = useCart();
  const { info, clearInfo } = useCheckout();

  const [option, setOption] = useState<PayOption>(isCodEnabled ? 'cod' : isCashfreeEnabled ? 'cashfree' : 'upi');
  const [upiId, setUpiId] = useState(SUCCESS_UPI);
  const [card, setCard] = useState<TestCard>({ number: SUCCESS_CARD, expiry: '12/34', cvv: '123' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef({ key: '', id: '' });

  useEffect(() => {
    setPageMeta({ title: 'Payment | Silveram', description: 'Pay securely for your Silveram order.', noindex: true });
    window.scrollTo(0, 0);
  }, []);

  // Details come first: send people who land here directly back to page one.
  useEffect(() => {
    if (isCheckoutEnabled && cart.length > 0 && !info) navigate('/checkout');
  }, [cart.length, info]);

  if (!isCheckoutEnabled || cart.length === 0 || !info) {
    return (
      <main id="main-content" tabIndex={-1} className="page-container-wide min-h-[60vh] pb-24 pt-12 text-brand-primary focus:outline-none">
        <h1 className="ed-h1">Payment</h1>
        <p className="mt-4 text-lg leading-relaxed text-text-secondary">
          {cart.length === 0 ? 'Your bag is empty.' : 'Please enter your delivery details first.'}
        </p>
        <a href={cart.length === 0 ? '/shop' : '/checkout'} className={buttonClasses('primary', 'lg', 'mt-8')}>
          {cart.length === 0 ? 'Shop the collection' : 'Enter details'}
        </a>
      </main>
    );
  }

  const email = user ? user.email : info.email;
  const canSubmit = option === 'cod' ? isCodEnabled : onlineAvailable;

  const requestIdFor = (key: string) => {
    if (requestRef.current.key !== key) requestRef.current = { key, id: getCheckoutRequestId(key) };
    return requestRef.current.id;
  };

  const complete = (order: Order) => {
    clearCheckoutRequest(order.id);
    saveLastOrder(order);
    if (order.guest) rememberGuestOrder({ id: order.id, email: order.email });
    clearCart();
    clearInfo();
    navigate(orderPath(order.id));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !canSubmit) return;

    if (option === 'upi') {
      const problem = validateTestUpi(upiId);
      if (problem) return setError(problem);
    } else if (option === 'card') {
      const problem = validateTestCard(card);
      if (problem) return setError(problem);
    }

    const customer = {
      name: info.fullName,
      phone: info.phone,
      ...(info.altPhone ? { altPhone: info.altPhone } : {}),
      address: info.address,
      ...(info.landmark ? { landmark: info.landmark } : {}),
      city: info.city,
      state: info.state,
      postalCode: info.postalCode,
      country: 'IN' as const,
    };
    const items = cart.map(({ id, quantity }) => ({ id, quantity }));
    const paymentMethod = option === 'cod' ? 'cod' : option === 'cashfree' ? 'cashfree' : 'test';
    const paymentChannel = option === 'upi' || option === 'card' ? option : undefined;
    const requestId = requestIdFor(JSON.stringify([paymentMethod, paymentChannel, email, customer, items]));

    setBusy(true);
    setError('');
    try {
      const placed = await apiRequest<OrderResponse>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          paymentMethod,
          ...(paymentChannel ? { paymentChannel } : {}),
          ...(user ? {} : { guestEmail: email }),
          customer,
          items,
        }),
      });

      if (placed.status === 'placed_cod' || placed.status === 'paid') {
        complete(placed.order);
        return;
      }

      if (paymentMethod === 'cashfree') {
        if (!placed.cashfreePaymentSessionId) {
          throw new Error('The payment provider is not configured. Please contact the store.');
        }
        if (!user) rememberGuestOrder({ id: placed.orderId, email });
        const checkoutResult = await openCashfreeCheckout(placed.cashfreePaymentSessionId, placed.cashfreeMode ?? 'production');
        // A gateway close can precede provider settlement. Poll the server-side provider check,
        // rather than treating the first "pending" response as a final failed payment.
        for (let attempt = 0; attempt < 8; attempt += 1) {
          try {
            const checked = await apiRequest<{ success: boolean; order: Order }>(
              `/orders/${encodeURIComponent(placed.orderId)}/verify-cashfree`,
              { method: 'POST', body: JSON.stringify(user ? {} : { email }) },
            );
            if (checked.success) {
              complete(checked.order);
              return;
            }
          } catch {
            // Keep polling: a short provider/API delay must not immediately tell the customer to pay again.
          }
          if (attempt < 7) await new Promise((resolve) => window.setTimeout(resolve, 1500));
        }
        if (checkoutResult?.error) {
          setError('Cashfree could not complete checkout. If money was deducted, do not pay again; your order will update when confirmed, or contact the store. Otherwise, you can try again.');
          setBusy(false);
          return;
        }
        navigate(orderPath(placed.orderId));
        return;
      }

      if (paymentMethod === 'test') {
        const declined = option === 'upi' ? upiId.toLowerCase() === DECLINE_UPI : card.number === DECLINE_CARD;
        const result = await apiRequest<{ order: Order }>(`/orders/${encodeURIComponent(placed.orderId)}/test-payment`, {
          method: 'POST',
          body: JSON.stringify({ outcome: declined ? 'declined' : 'success', ...(user ? {} : { email }) }),
        });
        complete(result.order);
        return;
      }

      throw new Error('This payment method is not available.');
    } catch (reason) {
      setError(
        reason instanceof ApiError && reason.status === 504
          ? 'Checkout is taking longer than expected. Your order may already be reserved; retry to resume it. If money was deducted, do not pay again; contact the store.'
          : reason instanceof Error ? reason.message : 'Unable to complete your payment. Please try again.',
      );
      if (reason instanceof ApiError && reason.status === 409) {
        clearCheckoutRequest(requestRef.current.id);
        requestRef.current = { key: '', id: '' };
      }
      setBusy(false);
    }
  };

  const optionCard = (
    value: PayOption,
    title: string,
    detail: string,
    flags: { badge?: string; comingSoon?: boolean } = {},
  ) => (
    <label
      className={`flex items-start gap-3 rounded-[var(--radius-media)] border p-4 transition-colors duration-[250ms] ${
        flags.comingSoon ? 'cursor-not-allowed bg-surface-secondary/60 opacity-70' : 'cursor-pointer'
      } ${option === value && !flags.comingSoon ? 'border-brand-primary bg-surface-white shadow-[inset_0_0_0_1px_var(--color-brand-primary)]' : 'border-border bg-surface-white hover:border-text-muted'}`}
    >
      <input
        type="radio"
        name="payment"
        value={value}
        checked={option === value && !flags.comingSoon}
        disabled={flags.comingSoon}
        onChange={() => {
          setOption(value);
          setError('');
        }}
        className="mt-0.5 size-5 shrink-0 accent-brand-primary"
      />
      <span className="flex-1">
        <strong className="flex flex-wrap items-center gap-2">
          {title}
          {flags.badge && (
            <span className="rounded-full bg-brand-primary px-2 py-0.5 text-xs font-semibold text-surface-primary">
              {flags.badge}
            </span>
          )}
          {flags.comingSoon && (
            <span className="rounded-full border border-border-strong px-2 py-0.5 text-xs font-semibold text-text-secondary">
              Coming soon
            </span>
          )}
        </strong>
        <span className="text-[0.9375rem] leading-relaxed text-text-secondary">{detail}</span>
      </span>
    </label>
  );

  return (
    <CheckoutFrame step={2} title="Payment">
      <div className="panel mb-8 grid gap-4 p-5 text-[0.9375rem] sm:grid-cols-2">
        <div>
          <p className="type-eyebrow text-text-muted">Contact</p>
          <p className="mt-1 break-all">{email}</p>
          <p>
            {info.phone}
            {info.altPhone ? `, ${info.altPhone}` : ''}
          </p>
        </div>
        <div>
          <p className="type-eyebrow text-text-muted">Deliver to</p>
          <p className="mt-1">
            {info.fullName}, {info.address}
            {info.landmark ? `, near ${info.landmark}` : ''}, {info.city}, {info.state} {info.postalCode}
          </p>
        </div>
        <a href="/checkout" className="inline-flex min-h-11 items-center justify-self-start text-text-secondary underline underline-offset-4 hover:text-text-primary sm:col-span-2">
          Change details
        </a>
      </div>

      <form className="space-y-6" onSubmit={(event) => void submit(event)} noValidate>
        <fieldset className="space-y-3">
          <legend className="form-heading mb-3">Choose how to pay</legend>

          {isCodEnabled && optionCard('cod', 'Cash on delivery', 'Pay in cash when your order arrives at your door.', { badge: 'Recommended' })}

          {isTestPaymentEnabled && optionCard('upi', 'UPI', 'Pay with any UPI app using your UPI ID')}
          {isTestPaymentEnabled && optionCard('card', 'Debit or credit card', 'Visa, Mastercard, RuPay')}
          {isCashfreeEnabled && optionCard('cashfree', 'UPI, QR code, debit or credit card', 'Pay securely with Cashfree: scan a QR, use any UPI app, or enter card details')}
          {!onlineAvailable && (
            <>
              {optionCard('upi', 'UPI', 'Google Pay, PhonePe, Paytm and other UPI apps', { comingSoon: true })}
              {optionCard('card', 'Debit or credit card', 'Visa, Mastercard, RuPay', { comingSoon: true })}
            </>
          )}
        </fieldset>

        {option === 'cod' && (
          <div className="panel p-5 text-[0.9375rem] leading-relaxed text-text-secondary">
            <p className="font-medium text-text-primary">How cash on delivery works</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Place your order now. You pay nothing today.</li>
              <li>
                Pay <strong className="text-text-primary">{formatINR(subtotal)}</strong> in cash to the delivery partner when the parcel arrives.
              </li>
              <li>Please keep the exact amount ready. We may call you on {info.phone} to confirm your order.</li>
            </ul>
          </div>
        )}
        {option === 'upi' && onlineAvailable && <TestUpiPanel upiId={upiId} onChange={setUpiId} />}
        {option === 'card' && onlineAvailable && <TestCardPanel card={card} onChange={setCard} />}

        <div>
          <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-72" disabled={busy || !canSubmit}>
            {busy
              ? option === 'cod'
                ? 'Placing your order…'
                : 'Processing payment…'
              : option === 'cod'
                ? `Place order · Pay ${formatINR(subtotal)} on delivery`
                : `Pay ${formatINR(subtotal)}${isTestPaymentEnabled && option !== 'cashfree' ? ' (test)' : ''}`}
          </Button>
          <p className="mt-4 min-h-5 text-sm text-danger" role="alert">
            {error}
          </p>
          <div className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-text-secondary">
            <p>
              <span className="font-semibold text-text-primary">Before you order:</span> we do not refund or take returns for a
              change of mind. If an item is defective, damaged, wrong or not as described, tell us and we will resolve it as the law
              provides. This does not affect your legal rights.
            </p>
            <p className="mt-2">
              By placing your order you accept Silveram’s{' '}
              <a href="/policy/terms" className="underline underline-offset-4">terms</a>. Please also read our{' '}
              <a href="/policy/returns" className="underline underline-offset-4">return and refund policy</a>,{' '}
              <a href="/policy/cancellation" className="underline underline-offset-4">cancellation policy</a>,{' '}
              <a href="/policy/shipping" className="underline underline-offset-4">shipping policy</a>,{' '}
              <a href="/policy/privacy" className="underline underline-offset-4">privacy policy</a> and{' '}
              <a href="/policy/grievance" className="underline underline-offset-4">grievance redressal</a>.
            </p>
          </div>
          <a href="/checkout" className="mt-2 inline-block min-h-11 text-sm leading-[2.75rem] text-text-secondary underline underline-offset-4 hover:text-text-primary">
            ← Back to delivery details
          </a>
        </div>
      </form>
    </CheckoutFrame>
  );
}
