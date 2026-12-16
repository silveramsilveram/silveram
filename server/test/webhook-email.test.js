import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test, { mock } from 'node:test';
import express from 'express';
import { createMemoryAppwrite } from './helpers/memory-appwrite.js';

// On Vercel the function is frozen once it has responded unless the remaining work is handed to
// waitUntil(). The Cashfree webhook is often the only request that sees a payment succeed, so its
// confirmation e-mail must be registered there or the customer never receives it.
test('webhook: the order confirmation e-mail is kept alive with waitUntil on Vercel', async (t) => {
  const mem = createMemoryAppwrite();
  const sent = [];
  const keptAlive = [];
  mock.module(new URL('../src/platform/appwrite.js', import.meta.url).href, { namedExports: mem.named });
  mock.module(new URL('../src/mail/transport.js', import.meta.url).href, {
    namedExports: {
      getMailer: () => ({ sendMail: async (message) => void sent.push(message) }),
      mailConfigured: () => true,
    },
  });
  mock.module('@vercel/functions', {
    namedExports: { waitUntil: (promise) => keptAlive.push(promise) },
  });

  const previous = process.env.VERCEL;
  process.env.VERCEL = '1';
  t.after(() => {
    if (previous === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous;
  });

  const config = {
    cashfreeEnabled: true,
    cashfreeSecretKey: 'cashfree-test-secret',
    storeName: 'Silveram',
    storeUrl: 'https://www.silveram.test',
    supportEmail: '',
    smtpFrom: 'Silveram <orders@silveram.test>',
  };
  const { createWebhookRouter } = await import('../src/routes/webhooks.js');
  const app = express();
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), createWebhookRouter(config));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  t.after(() => server.close());

  mem.seed('orders', 'w1', {
    userId: 'guest',
    email: 'buyer@example.com',
    status: 'pending_payment',
    paymentMethod: 'cashfree',
    amountInPaise: 99900,
    currency: 'INR',
    cashfreeOrderId: 'cf-order-1',
    itemsJson: JSON.stringify([{ productId: 'p1', sku: 'SV-001', name: 'Silver Frame', quantity: 1, unitPriceInPaise: 99900, lineTotalInPaise: 99900 }]),
    shippingJson: JSON.stringify({ name: 'Asha Rao', phone: '9876543210', address: '12 MG Road', city: 'Pune', state: 'Maharashtra', postalCode: '411001', country: 'IN' }),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    reservationExpiresAt: Date.now() + 600_000,
    confirmationEmailAttempts: 0,
  });

  const body = Buffer.from(JSON.stringify({
    type: 'PAYMENT_SUCCESS_WEBHOOK',
    data: {
      order: { order_id: 'cf-order-1' },
      payment: { cf_payment_id: 5551, payment_status: 'SUCCESS', payment_amount: 999, payment_currency: 'INR', payment_group: 'upi' },
    },
  }));
  const timestamp = '1760000000000';
  const signature = createHmac('sha256', config.cashfreeSecretKey).update(timestamp).update(body).digest('base64');
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/webhooks/cashfree`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-signature': signature, 'x-webhook-timestamp': timestamp },
    body,
  });

  assert.equal(response.status, 200);
  assert.equal(mem.get('orders', 'w1').status, 'paid');
  assert.equal(keptAlive.length, 1, 'the e-mail work must be registered with waitUntil');
  await Promise.all(keptAlive);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'buyer@example.com');
  assert.ok(mem.get('orders', 'w1').confirmationEmailSentAt);
});
