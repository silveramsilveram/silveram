/**
 * Editable storefront copy. Only statements that are true of the site as built
 * (or deliberately neutral) belong here — no invented policies, claims or metrics.
 *
 * Product facts (names, prices, descriptions, photographs) are never repeated here: sections read them from
 * `products.ts`, so a price or photograph is edited in exactly one place.
 */

import { PAYMENT_FAQ, acceptsCod, acceptsOnline } from '@/shared/config/payments';

/** Primary navigation (desktop bar and mobile menu). */
export const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Gifts', href: '/#gifting' },
  { label: 'Our story', href: '/#story' },
  { label: 'Visit us', href: '/#visit' },
] as const;

/** Extra links that live in the mobile menu only. */
export const MENU_EXTRA_LINKS = [
  { label: 'Track your order', href: '/track' },
  { label: 'Questions and answers', href: '/#faq' },
] as const;

export const ANNOUNCEMENT = acceptsCod ? 'Cash on delivery across India' : 'We deliver across India';

/**
 * Announcement strip. Every line is a fact the site already states elsewhere (checkout, footer, FAQ). Phones show the first.
 * Do not add offers, discounts or delivery times here until the store has confirmed them.
 */
export const ANNOUNCEMENT_ITEMS = [
  ANNOUNCEMENT,
  acceptsOnline ? 'UPI and cards accepted' : 'Check out as a guest, no account needed',
  'Visit the shop in Motihari, Bihar',
] as const;

/** First screen. The description says what is sold and where the shop is. */
export const HERO = {
  productId: 'product-5',
  description: 'Devotional lockets, festive jewellery and gifts for the home, from our shop in Motihari, Bihar.',
} as const;

/** The four facts under the hero: how to pay, how to order, where the shop is. Nothing here is a promise the store has not made. */
export const ASSURANCES = [
  acceptsCod
    ? { id: 'cod', title: 'Cash on delivery', text: 'Across India. Pay when it arrives.' }
    : { id: 'cod', title: 'Delivery across India', text: 'Follow your order online.' },
  acceptsOnline
    ? { id: 'online', title: 'UPI and cards', text: 'Online payments through Cashfree.' }
    : { id: 'online', title: 'Order tracking', text: 'Use your reference and email.' },
  { id: 'guest', title: 'Guest checkout', text: 'Order without an account.' },
  { id: 'shop', title: 'A real jewellery shop', text: 'Visit us in Motihari, Bihar.' },
] as const;

/* ----------------------------------------------------------------------------------------------
 * Homepage scenes. Order on the page: hero and assurances, collection, story, gifts, visit, questions, footer.
 * FEATURED, PROMISES, CRAFTSMANSHIP, OCCASIONS and RAIL belong to sections that are not on a page at the moment.
 * -------------------------------------------------------------------------------------------- */

/** Featured carousel: which photograph of each product to show. Add a `film` to a product to play it here. */
export const FEATURED = {
  label: 'Featured piece',
  slides: [
    { productId: 'product-1', imageIndex: 0 },
    { productId: 'product-2', imageIndex: 0 },
    { productId: 'product-3', imageIndex: 1 },
  ],
};

/** Editorial promise (the "Our story" anchor). The second line is the italic accent. */
export const PROMISE = {
  lines: ['A gift is never just an object.'],
  accent: 'It says “may good fortune stay with you”.',
  paragraphs: [
    'Silveram is the online shop of Ranjan Jewer Mahal in Motihari, Bihar. We keep the collection small: devotional pieces for the home and to wear, and jewellery for festivals and weddings.',
    'We only publish details we have verified. If a page does not mention something you need, such as weight or material, ask us before you buy.',
  ],
  image: { src: '/images/arch/silver-frame.webp', width: 406, height: 508, alt: 'Lakshmi and Ganesha frame on a wooden altar shelf beside a lit diya and marigolds' },
  cta: { label: 'Visit the shop', href: '/#visit' },
};

export const LINEUP = {
  heading: 'The collection',
  /** Shown large, beside the other six. Needs a portrait photograph of at least 800 by 1000px. */
  lead: { productId: 'product-6', image: '/images/card/adipurush-locket-lead.webp' },
};

/** Shop order: strongest photographs and pieces first. Products not listed here follow in catalogue order. */
export const SHOP_ORDER: readonly string[] = ['product-5', 'product-4', 'product-3', 'product-6', 'product-1', 'product-2', 'product-7'];

/** “Silveram is always”: only promises the site actually keeps. */
export const PROMISES = {
  heading: 'Silveram is always',
  items: [
    {
      id: 'selected',
      title: 'Thoughtfully selected',
      description: 'A small, considered collection rather than an endless catalogue.',
    },
    {
      id: 'transparency',
      title: 'Honest product details',
      description: 'We show only what we have verified. If a detail is missing, ask us before you buy.',
    },
    {
      id: 'assistance',
      title: 'Personal assistance',
      description: 'Questions about a piece? Chat with us on WhatsApp or visit the store in Motihari.',
    },
    {
      id: 'delivery',
      title: 'Clear communication',
      description: 'Delivery timelines and charges are confirmed with you before an order is placed.',
    },
  ],
} as const;

/** “Look closely”: what each photograph shows. Each tab pairs a detail with the photograph it describes. */
export const CRAFTSMANSHIP = {
  heading: 'Look closely.',
  description:
    'Fine detail is what makes a piece worth keeping. The frame carries an embossed relief of Lakshmi and Ganesha with a carved arch and pillars. The kada’s surfaces are cut with varied textures that catch the light. The ring pairs a sculpted peacock with enamel-like colour and set stones.',
  points: [
    {
      id: 'relief',
      label: 'Silver Frame',
      title: 'Embossed devotional relief',
      text: 'Silver Frame: Lakshmi, Ganesha and the Shubh Labh inscription.',
      productId: 'product-1',
      imageIndex: 4,
    },
    {
      id: 'texture',
      label: 'Silver Kada',
      title: 'Patterned surfaces',
      text: 'Silver Kada: geometric and textured patterns across the bangles.',
      productId: 'product-2',
      imageIndex: 0,
    },
    {
      id: 'colour',
      label: 'Peacock Ring',
      title: 'Colour and detail',
      text: 'Peacock Ring: feather-inspired shapes and colourful accents.',
      productId: 'product-3',
      imageIndex: 1,
    },
  ],
} as const;

/**
 * “Find the right piece for the moment”. Each phrase is quoted from the product's own description in products.ts,
 * so the suggestion never says more than the product copy does.
 */
export const OCCASIONS = {
  heading: 'Find the right piece for the moment.',
  ticker: ['Festivals', 'Weddings', 'Anniversaries', 'Housewarmings', 'Diwali and Dhanteras'],
  options: [
    { id: 'temple', label: 'A home temple', productId: 'product-1', quote: 'a thoughtful addition to your home temple', imageIndex: 3 },
    { id: 'festive', label: 'Festive days', productId: 'product-2', quote: 'suitable for festive occasions', imageIndex: 0 },
    { id: 'everyday', label: 'Everyday styling', productId: 'product-2', quote: 'everyday ethnic styling', imageIndex: 0 },
    { id: 'special', label: 'Special occasions', productId: 'product-3', quote: 'an elegant centrepiece for special occasions', imageIndex: 1 },
  ],
} as const;

/**
 * Gifts by budget. Each tier lists the products whose price falls in its range (read from products.ts), so the lists
 * stay right when a price changes; a tier with nothing in it is not shown.
 */
export const GIFTING = {
  heading: 'A gift for every budget.',
  description:
    'For Diwali and Dhanteras, weddings, anniversaries and housewarmings. Ask us about gift presentation for the piece you have in mind.',
  tiers: [
    { title: 'Under ₹1,000', from: 0, below: 1000, image: '/images/arch/kurta-pin.webp', slug: 'kurta-pin' },
    { title: 'Under ₹5,000', from: 1000, below: 5000, image: '/images/arch/shiv-locket.webp', slug: 'shiv-locket' },
    { title: '₹5,000 and above', from: 5000, below: Infinity, image: '/images/arch/chapka.webp', slug: 'chapka' },
  ],
} as const;

export const RAIL = {
  heading: 'From the collection.',
  description: 'More photographs of each piece. New pictures and films appear here as they are added.',
};

/** The shop in Motihari. Hours are not published here because the store has not supplied them. */
export const VISIT = {
  statement: 'Come and see the pieces in person.',
  description: 'Silveram is a shop in Motihari, Bihar, as well as online. Ask about any piece in the collection, or visit us.',
  /** Add a Cloudinary site photograph here later (siteImageUrl('editorial', name)); the layout already reserves the slot. */
  image: null as { src: string; fallbackSrc?: string; width: number; height: number; alt: string } | null,
};

export type FaqCategory = 'The pieces' | 'Ordering' | 'Delivery and returns' | 'Visit and contact';

export const FAQ_CATEGORIES: readonly FaqCategory[] = ['The pieces', 'Ordering', 'Delivery and returns', 'Visit and contact'];

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

/** Answers below stay neutral until the store supplies verified policies. */
export const FAQS: FaqItem[] = [
  {
    id: 'faq-material',
    category: 'The pieces',
    question: 'What material is each product made from?',
    answer:
      'Each product page lists its material and purity once verified details are added. If a detail is not shown, please ask us on WhatsApp before you buy.',
  },
  {
    id: 'faq-purity',
    category: 'The pieces',
    question: 'How can I verify silver purity?',
    answer:
      'Ask us for the purity details of the piece you are considering. You can also have any silver item tested by an independent jeweller or assay centre.',
  },
  {
    id: 'faq-gifting',
    category: 'The pieces',
    question: 'Do you offer gift packaging?',
    answer: 'Please ask us on WhatsApp about gift packaging for the piece you are interested in.',
  },
  {
    id: 'faq-order',
    category: 'Ordering',
    question: 'How do I place an order?',
    answer:
      'Add pieces to your bag, enter your delivery details and choose how to pay. You can check out as a guest or with an account, and we email your order confirmation. WhatsApp is only for questions, not for placing orders.',
  },
  {
    id: 'faq-payment',
    category: 'Ordering',
    question: 'Which payment methods do you accept?',
    answer: PAYMENT_FAQ,
  },
  {
    id: 'faq-delivery',
    category: 'Delivery and returns',
    question: 'What are the delivery timelines?',
    answer:
      'Delivery timelines depend on your location. Delivery timelines and charges are shown before you pay. Message us on WhatsApp if you have a question.',
  },
  {
    id: 'faq-returns',
    category: 'Delivery and returns',
    question: 'What is the return and refund policy?',
    answer:
      'We do not refund or take returns for a change of mind. If an item is defective, damaged, wrong or not as described, contact us and we will resolve it as the law provides. Your legal rights are not affected. The full policy is linked in the footer.',
  },
  {
    id: 'faq-contact',
    category: 'Visit and contact',
    question: 'How can I contact the store?',
    answer: 'The quickest way is WhatsApp on +91 77669 11777, or message us on Instagram @silveram__. Our address and contact details are at the bottom of this page.',
  },
  {
    id: 'faq-visit',
    category: 'Visit and contact',
    question: 'Can I visit the store?',
    answer:
      'Yes. Silveram is at Pani Tanki, Main Rd, beside Bank of Baroda, beside Meena Bazar Bridge, Rajendra Nagar, Motihari, Bihar 845401. Use “Get directions” in the footer to open Google Maps.',
  },
];
