import { isCashfreeEnabled, isCodEnabled } from '@/shared/lib/api';

/**
 * What the store can say about paying. Every page reads these lines, and they follow the same flags as the
 * payment page, so a product page can never say "coming soon" about a method the checkout already accepts.
 */
export const acceptsOnline = isCashfreeEnabled;
export const acceptsCod = isCodEnabled;

/** Short form for tight spaces, e.g. "Cash on delivery, UPI or card". */
export const PAYMENT_METHODS = [acceptsCod && 'Cash on delivery', acceptsOnline && 'UPI or card'].filter(Boolean).join(', ');

/** One sentence for the bag and product pages. */
export const PAYMENT_SENTENCE =
  acceptsCod && acceptsOnline
    ? 'Pay cash on delivery anywhere in India, or pay online by UPI or card.'
    : acceptsOnline
      ? 'Pay online by UPI, debit card or credit card.'
      : 'Pay cash on delivery anywhere in India. UPI and card payments are coming soon.';

export const PAYMENT_FAQ =
  acceptsCod && acceptsOnline
    ? 'Cash on delivery across India, or pay online by UPI, QR code, debit card or credit card. Online payments are handled by Cashfree.'
    : acceptsOnline
      ? 'Pay online by UPI, QR code, debit card or credit card. Online payments are handled by Cashfree.'
      : 'Cash on delivery is available now: pay in cash when your order arrives. UPI and debit/credit card payments are coming soon.';
