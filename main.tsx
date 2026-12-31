import { createPortal } from 'react-dom';
import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Menu, Minus, Plus, Ruler, Search, ShoppingBag, Trash2, User, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// ===== products =====
// ============================================================================
type GarmentCategory = 'shirt' | 'trouser';

interface SizeEntry {
  label: string;
  /** Set stock to a number once inventory is finalized, or null while pending confirmation */
  stock: number | null;
  /** Whether the size is selectable for pre-order / bag placement */
  available: boolean;
}

interface ProductSpecItem {
  label: string;
  value: string;
  isPlaceholder?: boolean;
}

interface WardrobeImageSet {
  front: string;
  back: string;
  side: string;
}

interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: GarmentCategory;
  colourName: string;
  colourHex: string;
  colourSecondaryHex: string;
  /** Editable price in INR. Keep null until final catalogue pricing is confirmed. */
  priceInr: number | null;
  pricePlaceholderLabel: string;
  shortDescription: string;
  editorialNote: string;
  /** Editable fabric composition. Keep null until mill specifications are confirmed. */
  fabricComposition: string | null;
  careNote: string;
  sizes: SizeEntry[];
  details: ProductSpecItem[];
  pairCompatibleWith: string[];
  studioPreviewNote: string;
  realProductImages: string[];
  wardrobeImages?: WardrobeImageSet;
}

interface CampaignAssetPaths {
  brandIntro: string;
  editorialDirection: string;
  spheres: {
    work: string;
    city: string;
  };
}

const CAMPAIGN_ASSETS: CampaignAssetPaths = {
  brandIntro: '/images/editorial/switch-on.jpg',
  editorialDirection: '/images/editorial/man-direction.jpg',
  spheres: {
    work: '/images/editorial/at-work.jpg',
    city: '/images/editorial/city.jpg',
  },
};

const DEFAULT_SHIRT_SIZES: SizeEntry[] = [
  { label: 'M', stock: null, available: true },
  { label: 'L', stock: null, available: true },
  { label: 'XL', stock: null, available: true },
  { label: 'XXL', stock: null, available: true },
];

const DEFAULT_TROUSER_SIZES: SizeEntry[] = [
  { label: '30', stock: null, available: true },
  { label: '32', stock: null, available: true },
  { label: '34', stock: null, available: true },
  { label: '36', stock: null, available: true },
  { label: '38', stock: null, available: true },
];

const ALL_TROUSER_IDS = ['bv-trouser-pleated', 'bv-trouser-grey', 'bv-trouser-cream', 'bv-trouser-wood'];

const SHIRT_PRODUCTS: Product[] = [
  {
    id: 'bv-shirt-pine',
    slug: 'the-pine',
    name: 'The Pine',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Pine',
    colourHex: '#173D32',
    colourSecondaryHex: '#0F2820',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'A loose-fit formal shirt with a spread collar and a clean front.',
    editorialNote:
      'This shirt comes in a forest-toned green. Wear it with our high-rise pleated trousers for a full day of work.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-pine/front.png',
      back: '/images/products/the-pine/back.png',
      side: '/images/products/the-pine/side.png',
    },
    realProductImages: [
      '/images/products/the-pine/front.png',
      '/images/products/the-pine/back.png',
      '/images/products/the-pine/side.png',
    ],
  },
  {
    id: 'bv-shirt-camel',
    slug: 'the-camel',
    name: 'The Camel',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Camel',
    colourHex: '#B69472',
    colourSecondaryHex: '#937355',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'A warm camel that sits easily against dark trousers.',
    editorialNote:
      'It stays with you from the morning meeting to dinner.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-camel/front.png',
      back: '/images/products/the-camel/back.png',
      side: '/images/products/the-camel/side.png',
    },
    realProductImages: [
      '/images/products/the-camel/front.png',
      '/images/products/the-camel/back.png',
      '/images/products/the-camel/side.png',
    ],
  },
  {
    id: 'bv-shirt-aubergine',
    slug: 'the-aubergine',
    name: 'The Aubergine',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Aubergine',
    colourHex: '#462C38',
    colourSecondaryHex: '#311E27',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'A deep aubergine that stays quiet in the office.',
    editorialNote:
      'Restrained in daylight, richer in the evening.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-aubergine/front.png',
      back: '/images/products/the-aubergine/back.png',
      side: '/images/products/the-aubergine/side.png',
    },
    realProductImages: [
      '/images/products/the-aubergine/front.png',
      '/images/products/the-aubergine/back.png',
      '/images/products/the-aubergine/side.png',
    ],
  },
  {
    id: 'bv-shirt-dusk',
    slug: 'the-dusk',
    name: 'The Dusk',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Dusk',
    colourHex: '#343A40',
    colourSecondaryHex: '#252729',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'This slate shirt has a violet cast. It is roomy through the chest and clean at the shoulder.',
    editorialNote:
      'It suits days that run from meetings into the evening.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-dusk/front.png',
      back: '/images/products/the-dusk/back.png',
      side: '/images/products/the-dusk/side.png',
    },
    realProductImages: [
      '/images/products/the-dusk/front.png',
      '/images/products/the-dusk/back.png',
      '/images/products/the-dusk/side.png',
    ],
  },
  {
    id: 'bv-shirt-taupe',
    slug: 'the-taupe',
    name: 'The Taupe',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Taupe',
    colourHex: '#8E887E',
    colourSecondaryHex: '#6F6A62',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'This stone taupe sits between bone and charcoal, so it is easy to wear often.',
    editorialNote:
      'Clean buttons and relaxed sleeves that fall evenly.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-taupe/front.png',
      back: '/images/products/the-taupe/back.png',
      side: '/images/products/the-taupe/side.png',
    },
    realProductImages: [
      '/images/products/the-taupe/front.png',
      '/images/products/the-taupe/back.png',
      '/images/products/the-taupe/side.png',
    ],
  },
  {
    id: 'bv-shirt-rosewood',
    slug: 'the-rosewood',
    name: 'The Rosewood',
    subtitle: 'Modern Loose-Fit Formal Shirt',
    category: 'shirt',
    colourName: 'The Rosewood',
    colourHex: '#8E5341',
    colourSecondaryHex: '#7C4A38',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'A warm, earthy rose that looks right with dark trousers.',
    editorialNote:
      'It adds colour while remaining formal.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_SHIRT_SIZES,
    details: [
      { label: 'Fit', value: 'Modern Loose-Fit Formal' },
      { label: 'Collar', value: 'The spread collar holds its shape.' },
      { label: 'Cuffs', value: 'Each sleeve ends in a single-button cuff.' },
      { label: 'Placket', value: 'The front placket is clean and straight.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: ALL_TROUSER_IDS,
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-rosewood/front.png',
      back: '/images/products/the-rosewood/back.png',
      side: '/images/products/the-rosewood/side.png',
    },
    realProductImages: [
      '/images/products/the-rosewood/front.png',
      '/images/products/the-rosewood/back.png',
      '/images/products/the-rosewood/side.png',
    ],
  },
];

const TROUSER_PRODUCTS: Product[] = [
  {
    id: 'bv-trouser-pleated',
    slug: 'the-charcoal',
    name: 'The Charcoal',
    subtitle: 'High-Rise Pleated Trouser',
    category: 'trouser',
    colourName: 'The Charcoal',
    colourHex: '#252729',
    colourSecondaryHex: '#0F2820',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'These trousers have a high waist and double pleats, and they form the base of every outfit.',
    editorialNote:
      'They are made to pair with all six of our shirts.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_TROUSER_SIZES,
    details: [
      { label: 'Rise', value: 'The waistband sits high.' },
      { label: 'Front', value: 'The front has two pleats.' },
      { label: 'Leg', value: 'The leg is relaxed and tapers gently.' },
      { label: 'Compatibility', value: 'They match all six shirt colours.' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: SHIRT_PRODUCTS.map((s) => s.id),
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-charcoal/front.png',
      back: '/images/products/the-charcoal/back.png',
      side: '/images/products/the-charcoal/side.png',
    },
    realProductImages: [
      '/images/products/the-charcoal/front.png',
      '/images/products/the-charcoal/back.png',
      '/images/products/the-charcoal/side.png',
    ],
  },
  {
    id: 'bv-trouser-grey',
    slug: 'the-ashes',
    name: 'The Ashes',
    subtitle: 'Formal Trousers',
    category: 'trouser',
    colourName: 'The Ashes',
    colourHex: '#5A5856',
    colourSecondaryHex: '#3F3D3B',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'The Ashes is a pair of formal trousers with a high waist and pleats.',
    editorialNote:
      'A neutral that works with any of the six shirts.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_TROUSER_SIZES,
    details: [
      { label: 'Category', value: 'Formal Trousers' },
      { label: 'Colour', value: 'The Ashes' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: SHIRT_PRODUCTS.map((s) => s.id),
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-ashes/front.png',
      back: '/images/products/the-ashes/back.png',
      side: '/images/products/the-ashes/side.png',
    },
    realProductImages: [
      '/images/products/the-ashes/front.png',
      '/images/products/the-ashes/back.png',
      '/images/products/the-ashes/side.png',
    ],
  },
  {
    id: 'bv-trouser-cream',
    slug: 'the-clay',
    name: 'The Clay',
    subtitle: 'Formal Trousers',
    category: 'trouser',
    colourName: 'The Clay',
    colourHex: '#A8947C',
    colourSecondaryHex: '#877560',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'The Clay is a pair of formal trousers with a high waist and pleats.',
    editorialNote:
      'A light neutral for daytime pairs.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_TROUSER_SIZES,
    details: [
      { label: 'Category', value: 'Formal Trousers' },
      { label: 'Colour', value: 'The Clay' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: SHIRT_PRODUCTS.map((s) => s.id),
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-clay/front.png',
      back: '/images/products/the-clay/back.png',
      side: '/images/products/the-clay/side.png',
    },
    realProductImages: [
      '/images/products/the-clay/front.png',
      '/images/products/the-clay/back.png',
      '/images/products/the-clay/side.png',
    ],
  },
  {
    id: 'bv-trouser-wood',
    slug: 'the-wood',
    name: 'The Wood',
    subtitle: 'Formal Trousers',
    category: 'trouser',
    colourName: 'The Wood',
    colourHex: '#634D40',
    colourSecondaryHex: '#4A3930',
    priceInr: null,
    pricePlaceholderLabel: 'Price to be confirmed',
    shortDescription:
      'The Wood is a pair of formal trousers with a high waist and pleats.',
    editorialNote:
      'A warm neutral that grounds the lighter shirts.',
    fabricComposition: null,
    careNote: 'We will share care instructions before launch.',
    sizes: DEFAULT_TROUSER_SIZES,
    details: [
      { label: 'Category', value: 'Formal Trousers' },
      { label: 'Colour', value: 'The Wood' },
      { label: 'Origin', value: 'Designed in India' },
    ],
    pairCompatibleWith: SHIRT_PRODUCTS.map((s) => s.id),
    studioPreviewNote: 'Original studio garment photography',
    wardrobeImages: {
      front: '/images/products/the-wood/front.png',
      back: '/images/products/the-wood/back.png',
      side: '/images/products/the-wood/side.png',
    },
    realProductImages: [
      '/images/products/the-wood/front.png',
      '/images/products/the-wood/back.png',
      '/images/products/the-wood/side.png',
    ],
  },
];

const ALL_PRODUCTS: Product[] = [...SHIRT_PRODUCTS, ...TROUSER_PRODUCTS];

const SIZE_GUIDE_PLACEHOLDER = {
  shirt: {
    note: 'The below sizes are in inches.',
    columns: ['Size', 'Chest', 'Length', 'Shoulder'],
    rows: [
      ['M', '21', '28.5', '17.5'],
      ['L', '22', '29.5', '18'],
      ['XL', '23', '30.5', '18.5'],
      ['XXL', '24', '31.5', '19'],
    ],
  },
  trouser: {
    note: 'The below sizes are in inches.',
    columns: ['', 'S', 'M', 'L', 'XL', 'XXL'],
    rows: [
      ['Size', '30', '32', '34', '36', '38'],
      ['Hip', '37', '39', '41', '43', '45'],
      ['Inseam', '29.5', '29', '28.5', '28.5', '28.5'],
      ['Outseam', '38.5', '38.5', '38.5', '38.5', '38.5'],
      ['Waist', '31', '33', '35', '37', '39'],
    ],
  },
};

interface DetailHighlight {
  id: string;
  index: string;
  title: string;
  garment: 'Shirt' | 'Trouser' | 'The Pair';
  summary: string;
  specNote: string;
  anchorY: number;
  anchorX: number;
}

const DETAIL_HIGHLIGHTS: DetailHighlight[] = [
  {
    id: 'silhouette',
    index: '01',
    title: 'SHIRT SILHOUETTE',
    garment: 'Shirt',
    summary:
      'The shirt is loose through the chest and body without bunching.',
    specNote: '',
    anchorX: 50,
    anchorY: 36,
  },
  {
    id: 'collar',
    index: '02',
    title: 'COLLAR',
    garment: 'Shirt',
    summary:
      'Balanced spread collar cut to stand upright whether buttoned at the neck or worn open by one button.',
    specNote: '',
    anchorX: 50,
    anchorY: 16,
  },
  {
    id: 'cuffs',
    index: '03',
    title: 'CUFFS',
    garment: 'Shirt',
    summary:
      'The single-button cuffs sit neatly at the wrist.',
    specNote: '',
    anchorX: 20,
    anchorY: 50,
  },
  {
    id: 'buttons',
    index: '04',
    title: 'BUTTONS',
    garment: 'Shirt',
    summary:
      'The matte buttons follow the colour of the shirt and run in a straight line.',
    specNote: '',
    anchorX: 50,
    anchorY: 28,
  },
  {
    id: 'pleats',
    index: '05',
    title: 'TROUSER PLEATS',
    garment: 'Trouser',
    summary:
      'The forward pleats give room at the hip and keep the front line sharp.',
    specNote: '',
    anchorX: 43,
    anchorY: 64,
  },
  {
    id: 'waistline',
    index: '06',
    title: 'WAISTLINE',
    garment: 'Trouser',
    summary:
      'The high waist meets the shirt and makes the leg look longer.',
    specNote: '',
    anchorX: 50,
    anchorY: 56,
  },
  {
    id: 'proportions',
    index: '07',
    title: 'OVERALL OUTFIT PROPORTIONS',
    garment: 'The Pair',
    summary:
      'We plan the hem, shoulder and trouser break as one outfit.',
    specNote: '',
    anchorX: 58,
    anchorY: 78,
  },
];

// ============================================================================
// ===== catalogue =====
// ============================================================================
interface CartItem {
  key: string;
  productId: string;
  name: string;
  subtitle: string;
  colourName: string;
  colourHex: string;
  category: 'shirt' | 'trouser';
  size: string;
  quantity: number;
  priceInr: number | null;
  pairGroupId?: string;
}

interface CartSummary {
  totalItems: number;
  hasConfirmedPricing: boolean;
  hasPendingPricing: boolean;
  confirmedSubtotalInr: number;
}

function formatProductPrice(priceInr: number | null, fallbackLabel = 'Price to be confirmed'): string {
  if (priceInr === null || Number.isNaN(priceInr)) {
    return fallbackLabel;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(priceInr);
}

function buildCartItemKey(productId: string, size: string, pairGroupId?: string): string {
  return pairGroupId ? `${productId}::${size}::${pairGroupId}` : `${productId}::${size}`;
}

function addOrIncrementCartItem(
  items: CartItem[],
  product: Product,
  size: string,
  quantity = 1,
  pairGroupId?: string
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const key = buildCartItemKey(product.id, size, pairGroupId);
  const existingIndex = items.findIndex((item) => item.key === key);

  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }

  return [
    ...items,
    {
      key,
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      colourName: product.colourName,
      colourHex: product.colourHex,
      category: product.category,
      size,
      quantity: safeQty,
      priceInr: product.priceInr,
      pairGroupId,
    },
  ];
}

function addPairToCart(
  items: CartItem[],
  shirt: Product,
  shirtSize: string,
  trouser: Product,
  trouserSize: string,
  quantity = 1,
  pairId = `pair-${shirt.slug}-${shirtSize}-${trouserSize}`
): CartItem[] {
  const withShirt = addOrIncrementCartItem(items, shirt, shirtSize, quantity, pairId);
  return addOrIncrementCartItem(withShirt, trouser, trouserSize, quantity, pairId);
}

function updateCartItemQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

function removeCartItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

function summarizeCart(items: CartItem[]): CartSummary {
  let totalItems = 0;
  let hasConfirmedPricing = false;
  let hasPendingPricing = false;
  let confirmedSubtotalInr = 0;

  for (const item of items) {
    totalItems += item.quantity;
    if (item.priceInr === null) {
      hasPendingPricing = true;
    } else {
      hasConfirmedPricing = true;
      confirmedSubtotalInr += item.priceInr * item.quantity;
    }
  }

  return {
    totalItems,
    hasConfirmedPricing,
    hasPendingPricing,
    confirmedSubtotalInr,
  };
}

function searchCatalogue(products: Product[], query: string): Product[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return products;

  return products.filter((product) => {
    const haystack = [
      product.name,
      product.subtitle,
      product.colourName,
      product.category,
      product.shortDescription,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

function validateEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

// ============================================================================
// ===== wardrobe =====
// ============================================================================
interface RailLayoutInput {
  containerWidth: number;
  garmentCount: number;
  frontWidth: number;
  sideWidth: number;
  activeIndex: number;
}

interface RailItemPosition {
  centerX: number;
  zIndex: number;
  isFront: boolean;
}

interface PendulumState {
  angle: number;
  velocity: number;
}

const PENDULUM_K = 38;
const PENDULUM_DAMPING = 2.1;
const PENDULUM_MAX_ANGLE = 7;

/**
 * Computes horizontal center X positions along a clothing rail.
 * Inactive garments hang compactly side-on; when one garment is active (hovered or selected),
 * adjacent garments slide apart smoothly to make room for its full front silhouette.
 */
function computeRailPositions({
  containerWidth,
  garmentCount,
  frontWidth,
  sideWidth,
  activeIndex,
}: RailLayoutInput): {
  pitch: number;
  railLeft: number;
  railWidth: number;
  items: RailItemPosition[];
} {
  if (garmentCount <= 0) {
    return { pitch: 0, railLeft: 0, railWidth: 0, items: [] };
  }

  const edge = Math.max(20, containerWidth * 0.06);
  const availableRoom = Math.max(80, containerWidth - edge * 2 - frontWidth);
  const pitch =
    garmentCount > 1
      ? Math.max(24, Math.min(sideWidth * 0.96, availableRoom / (garmentCount - 1)))
      : 0;

  const span = (garmentCount - 1) * pitch;
  const startX = containerWidth / 2 - span / 2;

  const pad = Math.max(frontWidth * 0.52, sideWidth) + 18;
  const railLeft = Math.max(8, startX - pad);
  const railWidth = Math.min(containerWidth - 16, span + pad * 2);

  const items: RailItemPosition[] = [];
  for (let i = 0; i < garmentCount; i++) {
    let cx = startX + i * pitch;
    if (activeIndex >= 0 && i !== activeIndex) {
      const clearance = frontWidth * 0.5 + sideWidth * 0.45 - sideWidth * 0.1;
      const shift = Math.max(0, clearance - pitch);
      cx += Math.sign(i - activeIndex) * shift;
    }
    const zIndex =
      i === activeIndex
        ? 40
        : activeIndex < 0
        ? i + 1
        : 30 - Math.abs(i - activeIndex);

    items.push({
      centerX: cx,
      zIndex,
      isFront: i === activeIndex,
    });
  }

  return { pitch, railLeft, railWidth, items };
}

function stepGarmentIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

type GarmentViewSide = 'front' | 'back';

interface WardrobeSelectionState {
  activeProductId: string;
  viewSide: GarmentViewSide;
}

interface IdentifiedProduct {
  id: string;
}

function resolveActiveProduct<T extends IdentifiedProduct>(
  products: readonly T[],
  activeProductId: string
): { product: T; index: number } {
  const idx = products.findIndex((p) => p.id === activeProductId);
  const safeIndex = idx >= 0 ? idx : 0;
  return {
    product: products[safeIndex],
    index: safeIndex,
  };
}

function selectProductById<T extends IdentifiedProduct>(
  products: readonly T[],
  current: WardrobeSelectionState,
  productId: string
): WardrobeSelectionState {
  const exists = products.some((p) => p.id === productId);
  if (!exists || current.activeProductId === productId) {
    return current;
  }
  return {
    activeProductId: productId,
    viewSide: 'front',
  };
}

function stepSelectedProduct<T extends IdentifiedProduct>(
  products: readonly T[],
  current: WardrobeSelectionState,
  delta: number
): {
  state: WardrobeSelectionState;
  nextProduct: T | undefined;
  nextIndex: number;
  previousIndex: number;
} {
  if (products.length === 0) {
    return {
      state: current,
      nextProduct: undefined,
      nextIndex: 0,
      previousIndex: 0,
    };
  }
  const { index: previousIndex } = resolveActiveProduct(products, current.activeProductId);
  const nextIndex = stepGarmentIndex(previousIndex, delta, products.length);
  const nextProduct = products[nextIndex];
  return {
    state: {
      activeProductId: nextProduct.id,
      viewSide: 'front',
    },
    nextProduct,
    nextIndex,
    previousIndex,
  };
}

function toggleSelectedViewSide(
  current: WardrobeSelectionState,
  side: GarmentViewSide
): WardrobeSelectionState {
  if (current.viewSide === side) return current;
  return {
    ...current,
    viewSide: side,
  };
}

interface HoverGuardInput {
  pointerType: string;
  isDragging: boolean;
  nowMs: number;
  suppressUntilMs: number;
  pointerX: number;
  pointerY: number;
  anchor: { x: number; y: number } | null;
  moveThresholdPx?: number;
}

function shouldTriggerHoverSelect({
  pointerType,
  isDragging,
  nowMs,
  suppressUntilMs,
  pointerX,
  pointerY,
  anchor,
  moveThresholdPx = 12,
}: HoverGuardInput): boolean {
  if (pointerType !== 'mouse' || isDragging) {
    return false;
  }
  if (nowMs < suppressUntilMs && anchor) {
    const movedDist = Math.hypot(pointerX - anchor.x, pointerY - anchor.y);
    if (movedDist < moveThresholdPx) {
      return false;
    }
  }
  return true;
}

function stepPendulum(state: PendulumState, dtSeconds: number): PendulumState {
  const dt = Math.min(0.033, Math.max(0.001, dtSeconds));
  const acc = -PENDULUM_K * state.angle - PENDULUM_DAMPING * state.velocity;
  const nextVel = state.velocity + acc * dt;
  const nextAngle = Math.max(
    -PENDULUM_MAX_ANGLE,
    Math.min(PENDULUM_MAX_ANGLE, state.angle + nextVel * dt)
  );

  if (Math.abs(nextAngle) < 0.01 && Math.abs(nextVel) < 0.02) {
    return { angle: 0, velocity: 0 };
  }

  return { angle: nextAngle, velocity: nextVel };
}

// ============================================================================
// ===== imagePreloader =====
// ============================================================================
type ImageLoadStatus = 'idle' | 'loading' | 'ready' | 'error';
type ImageFetchPriority = 'high' | 'auto' | 'low';

interface ImageLoadEntry {
  url: string;
  status: ImageLoadStatus;
  width: number;
  height: number;
  errorCount: number;
}

interface WardrobePreloadPlan {
  criticalVisible: string[];
  immediatePair: string[];
  background: string[];
}

interface QueuedImageTask {
  url: string;
  priority: ImageFetchPriority;
}

const PRIORITY_RANK: Record<ImageFetchPriority, number> = {
  high: 0,
  auto: 1,
  low: 2,
};

const CRITICAL_CONCURRENCY = 6;
const BACKGROUND_CONCURRENCY = 3;

const entryCache = new Map<string, ImageLoadEntry>();
const inFlightPromises = new Map<string, Promise<ImageLoadEntry>>();
const retainedImages = new Map<string, HTMLImageElement>();
const listeners = new Set<() => void>();

const pendingQueue: QueuedImageTask[] = [];
const queuedUrlSet = new Set<string>();
let activeWorkers = 0;

function addUnique(target: string[], seen: Set<string>, url: string | undefined): void {
  if (!url || seen.has(url)) return;
  seen.add(url);
  target.push(url);
}

/**
 * Returns every unique wardrobe image URL declared across the given products.
 */
function collectAllWardrobeUrls(products: readonly Product[]): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const product of products) {
    addUnique(urls, seen, product.wardrobeImages?.front);
    addUnique(urls, seen, product.wardrobeImages?.back);
    addUnique(urls, seen, product.wardrobeImages?.side);
  }
  return urls;
}

/**
 * Builds a strictly deduplicated 3-tier preload plan centered on the active garment:
 * - criticalVisible: active garment's current face + all other resting garments' side views
 * - immediatePair: active garment's opposite face & side + immediate neighbor front/back views
 * - background: remaining front/back views radiating outward from the active index
 */
function buildWardrobePreloadPlan(
  products: readonly Product[],
  activeProductId: string,
  activeViewSide: GarmentViewSide = 'front'
): WardrobePreloadPlan {
  const criticalVisible: string[] = [];
  const immediatePair: string[] = [];
  const background: string[] = [];

  if (products.length === 0) {
    return { criticalVisible, immediatePair, background };
  }

  const seen = new Set<string>();
  const foundIdx = products.findIndex((p) => p.id === activeProductId);
  const activeIdx = foundIdx >= 0 ? foundIdx : 0;
  const activeProduct = products[activeIdx];
  const oppositeSide: GarmentViewSide = activeViewSide === 'front' ? 'back' : 'front';

  // Tier 0: active garment's currently viewed face FIRST, then resting side views
  addUnique(criticalVisible, seen, activeProduct.wardrobeImages?.[activeViewSide]);
  for (let i = 0; i < products.length; i++) {
    if (i === activeIdx) continue;
    addUnique(criticalVisible, seen, products[i].wardrobeImages?.side);
  }

  // Tier 1: active garment's opposite face + side, then immediate left/right neighbors' front/back
  addUnique(immediatePair, seen, activeProduct.wardrobeImages?.[oppositeSide]);
  addUnique(immediatePair, seen, activeProduct.wardrobeImages?.side);

  const neighborIndices = [
    stepGarmentIndex(activeIdx, 1, products.length),
    stepGarmentIndex(activeIdx, -1, products.length),
  ];
  for (const nIdx of neighborIndices) {
    if (nIdx === activeIdx) continue;
    const neighbor = products[nIdx];
    addUnique(immediatePair, seen, neighbor.wardrobeImages?.front);
    addUnique(immediatePair, seen, neighbor.wardrobeImages?.back);
  }

  // Tier 2: remaining garments radiating outward from activeIdx
  const maxStep = Math.ceil(products.length / 2);
  for (let step = 2; step <= maxStep; step++) {
    for (const delta of [step, -step]) {
      const idx = stepGarmentIndex(activeIdx, delta, products.length);
      if (idx === activeIdx) continue;
      const product = products[idx];
      addUnique(background, seen, product.wardrobeImages?.front);
      addUnique(background, seen, product.wardrobeImages?.back);
      addUnique(background, seen, product.wardrobeImages?.side);
    }
  }

  // Safety sweep for any remaining URL (e.g., if step math skipped an edge index)
  for (const product of products) {
    addUnique(background, seen, product.wardrobeImages?.front);
    addUnique(background, seen, product.wardrobeImages?.back);
    addUnique(background, seen, product.wardrobeImages?.side);
  }

  return { criticalVisible, immediatePair, background };
}

/**
 * Builds the immediate priority URL list when a user selects/hovers a product or flips FRONT/BACK.
 */
function buildSelectionPriorityTasks(
  products: readonly Product[],
  activeProductId: string,
  activeViewSide: GarmentViewSide
): QueuedImageTask[] {
  if (products.length === 0) return [];
  const foundIdx = products.findIndex((p) => p.id === activeProductId);
  const activeIdx = foundIdx >= 0 ? foundIdx : 0;
  const activeProduct = products[activeIdx];
  const oppositeSide: GarmentViewSide = activeViewSide === 'front' ? 'back' : 'front';

  const seen = new Set<string>();
  const tasks: QueuedImageTask[] = [];
  const push = (url: string | undefined, priority: ImageFetchPriority) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    tasks.push({ url, priority });
  };

  push(activeProduct.wardrobeImages?.[activeViewSide], 'high');
  push(activeProduct.wardrobeImages?.[oppositeSide], 'high');
  push(activeProduct.wardrobeImages?.side, 'auto');

  const leftIdx = stepGarmentIndex(activeIdx, -1, products.length);
  const rightIdx = stepGarmentIndex(activeIdx, 1, products.length);
  for (const idx of [rightIdx, leftIdx]) {
    if (idx === activeIdx) continue;
    push(products[idx].wardrobeImages?.front, 'auto');
    push(products[idx].wardrobeImages?.back, 'auto');
  }

  return tasks;
}

/**
 * Returns true once every URL has reached a terminal state ('ready' or 'error').
 */
function areUrlsSettled(
  urls: readonly string[],
  states: Readonly<Record<string, ImageLoadEntry>>
): boolean {
  if (urls.length === 0) return true;
  return urls.every((url) => {
    const status = states[url]?.status;
    return status === 'ready' || status === 'error';
  });
}

/**
 * Pure helper to merge/promote tasks into a queue with deduplication and priority ordering.
 */
function mergePriorityQueue(
  queue: readonly QueuedImageTask[],
  incoming: readonly QueuedImageTask[],
  completedOrInFlight: ReadonlySet<string>
): QueuedImageTask[] {
  const byUrl = new Map<string, QueuedImageTask>();
  for (const task of queue) {
    if (!completedOrInFlight.has(task.url)) {
      byUrl.set(task.url, { ...task });
    }
  }
  for (const task of incoming) {
    if (completedOrInFlight.has(task.url)) continue;
    const existing = byUrl.get(task.url);
    if (!existing || PRIORITY_RANK[task.priority] < PRIORITY_RANK[existing.priority]) {
      byUrl.set(task.url, { ...task });
    }
  }

  const high: QueuedImageTask[] = [];
  const auto: QueuedImageTask[] = [];
  const low: QueuedImageTask[] = [];

  // Put newly promoted incoming tasks ahead of older tasks of the same priority
  const incomingOrder = new Set(incoming.map((t) => t.url));
  const ordered: QueuedImageTask[] = [];
  for (const task of incoming) {
    const resolved = byUrl.get(task.url);
    if (resolved) {
      ordered.push(resolved);
      byUrl.delete(task.url);
    }
  }
  for (const remaining of byUrl.values()) {
    if (!incomingOrder.has(remaining.url)) {
      ordered.push(remaining);
    }
  }

  for (const task of ordered) {
    if (task.priority === 'high') high.push(task);
    else if (task.priority === 'auto') auto.push(task);
    else low.push(task);
  }

  return [...high, ...auto, ...low];
}

function getOrCreateEntry(url: string): ImageLoadEntry {
  let entry = entryCache.get(url);
  if (!entry) {
    entry = { url, status: 'idle', width: 0, height: 0, errorCount: 0 };
    entryCache.set(url, entry);
  }
  return entry;
}

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function subscribeImageCache(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getImageEntrySnapshot(url: string): ImageLoadEntry {
  return entryCache.get(url) ?? { url, status: 'idle', width: 0, height: 0, errorCount: 0 };
}

function getImageSnapshotMap(urls: readonly string[]): Record<string, ImageLoadEntry> {
  const snapshot: Record<string, ImageLoadEntry> = {};
  for (const url of urls) {
    snapshot[url] = getImageEntrySnapshot(url);
  }
  return snapshot;
}

function loadAndDecodeImage(
  url: string,
  priority: ImageFetchPriority
): Promise<ImageLoadEntry> {
  const cached = entryCache.get(url);
  if (cached && cached.status === 'ready') {
    return Promise.resolve(cached);
  }

  const inFlight = inFlightPromises.get(url);
  if (inFlight) {
    return inFlight;
  }

  if (typeof Image === 'undefined') {
    return Promise.resolve(getOrCreateEntry(url));
  }

  const entry: ImageLoadEntry = {
    url,
    status: 'loading',
    width: cached?.width ?? 0,
    height: cached?.height ?? 0,
    errorCount: cached?.errorCount ?? 0,
  };
  entryCache.set(url, entry);
  emitChange();

  const promise = new Promise<ImageLoadEntry>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority?: ImageFetchPriority }).fetchPriority =
        priority;
    }

    let settled = false;

    const finishReady = () => {
      if (settled) return;
      settled = true;
      const readyEntry: ImageLoadEntry = {
        url,
        status: 'ready',
        width: img.naturalWidth,
        height: img.naturalHeight,
        errorCount: entry.errorCount,
      };
      entryCache.set(url, readyEntry);
      retainedImages.set(url, img);
      inFlightPromises.delete(url);
      emitChange();
      resolve(readyEntry);
    };

    const finishError = () => {
      if (settled) return;
      settled = true;
      img.onload = null;
      img.onerror = null;
      const failedEntry: ImageLoadEntry = {
        url,
        status: 'error',
        width: entry.width,
        height: entry.height,
        errorCount: entry.errorCount + 1,
      };
      entryCache.set(url, failedEntry);
      inFlightPromises.delete(url);
      emitChange();
      resolve(failedEntry);
    };

    const decodeAfterLoad = () => {
      img.onload = null;
      img.onerror = null;
      if (typeof img.decode === 'function') {
        img.decode().then(finishReady, () => {
          // Some browsers reject decode() even when the bitmap is fully downloaded.
          if (img.complete && img.naturalWidth > 0) {
            finishReady();
          } else {
            finishError();
          }
        });
      } else if (img.complete && img.naturalWidth > 0) {
        finishReady();
      } else {
        finishError();
      }
    };

    img.onload = decodeAfterLoad;
    img.onerror = finishError;
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      decodeAfterLoad();
    }
  });

  inFlightPromises.set(url, promise);
  return promise;
}

function getDesiredConcurrency(): number {
  const next = pendingQueue[0];
  if (next && next.priority === 'high') {
    return CRITICAL_CONCURRENCY;
  }
  return BACKGROUND_CONCURRENCY;
}

function pumpQueue(): void {
  while (pendingQueue.length > 0 && activeWorkers < getDesiredConcurrency()) {
    const task = pendingQueue.shift();
    if (!task) break;
    queuedUrlSet.delete(task.url);

    const existing = entryCache.get(task.url);
    if (existing?.status === 'ready' || inFlightPromises.has(task.url)) {
      continue;
    }

    activeWorkers += 1;
    loadAndDecodeImage(task.url, task.priority).finally(() => {
      activeWorkers = Math.max(0, activeWorkers - 1);
      pumpQueue();
    });
  }
}

function enqueueImageTasks(
  tasks: readonly QueuedImageTask[],
  options?: { retryErrors?: boolean }
): void {
  if (typeof Image === 'undefined' || tasks.length === 0) return;

  const skip = new Set<string>();
  for (const [url, entry] of entryCache.entries()) {
    if (entry.status === 'ready') {
      skip.add(url);
    } else if (entry.status === 'error' && !options?.retryErrors) {
      skip.add(url);
    }
  }
  for (const url of inFlightPromises.keys()) {
    skip.add(url);
  }

  const merged = mergePriorityQueue(pendingQueue, tasks, skip);
  pendingQueue.length = 0;
  queuedUrlSet.clear();
  for (const task of merged) {
    pendingQueue.push(task);
    queuedUrlSet.add(task.url);
  }

  pumpQueue();
}

function startWardrobePreload(
  products: readonly Product[],
  activeProductId: string,
  activeViewSide: GarmentViewSide = 'front'
): WardrobePreloadPlan {
  const plan = buildWardrobePreloadPlan(products, activeProductId, activeViewSide);
  const allTasks: QueuedImageTask[] = [
    ...plan.criticalVisible.map((url) => ({ url, priority: 'high' as const })),
    ...plan.immediatePair.map((url) => ({ url, priority: 'auto' as const })),
    ...plan.background.map((url) => ({ url, priority: 'low' as const })),
  ];
  enqueueImageTasks(allTasks);
  return plan;
}

function prioritizeWardrobeSelection(
  products: readonly Product[],
  activeProductId: string,
  activeViewSide: GarmentViewSide
): void {
  const tasks = buildSelectionPriorityTasks(products, activeProductId, activeViewSide);
  enqueueImageTasks(tasks, { retryErrors: false });
}

// ============================================================================
// ===== useScroll =====
// ============================================================================
function useScrollPosition(threshold = 48): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}

let activeLenis: Lenis | null = null;

function getFixedHeaderOffset(): number {
  if (typeof document === 'undefined') return 104;
  const header = document.querySelector('header');
  const fixedBar = header?.parentElement;
  if (!fixedBar) return 104;
  const height = Math.round(fixedBar.getBoundingClientRect().height);
  return height > 0 ? height : 104;
}

function scrollToElement(
  target: string | HTMLElement,
  extraOffset = 0
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return false;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const totalOffset = getFixedHeaderOffset() + extraOffset;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(el, {
      offset: -totalOffset,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return true;
  }

  const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - totalOffset);
  window.scrollTo({
    top: targetTop,
    behavior: prefersReduced ? 'auto' : 'smooth',
  });
  return true;
}

function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    activeLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (activeLenis === lenis) activeLenis = null;
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, [enabled]);
}

// ============================================================================
// ===== CartContext =====
// ============================================================================
interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  city: string;
  items: CartItem[];
  status: string;
}

interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  orders: OrderRecord[];
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (product: Product, size: string, quantity?: number) => void;
  addPair: (shirt: Product, shirtSize: string, trouser: Product, trouserSize: string, quantity?: number) => void;
  incrementItem: (key: string) => void;
  decrementItem: (key: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  placeOrderInquiry: (details: { name: string; email: string; phone: string; address: string; city: string; pincode: string }) => OrderRecord;
}

const STORAGE_CART_KEY = 'baza_vero_bag_v1';
const STORAGE_ORDERS_KEY = 'baza_vero_orders_v1';

const CartContext = createContext<CartContextValue | null>(null);

function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [orders]);

  const summary = useMemo(() => summarizeCart(items), [items]);

  const value: CartContextValue = {
    items,
    summary,
    isCartOpen,
    isSearchOpen,
    orders,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    addItem: (product, size, quantity = 1) => {
      setItems((prev) => addOrIncrementCartItem(prev, product, size, quantity));
      setIsCartOpen(true);
    },
    addPair: (shirt, shirtSize, trouser, trouserSize, quantity = 1) => {
      setItems((prev) => addPairToCart(prev, shirt, shirtSize, trouser, trouserSize, quantity));
      setIsCartOpen(true);
    },
    incrementItem: (key) => {
      setItems((prev) => updateCartItemQuantity(prev, key, 1));
    },
    decrementItem: (key) => {
      setItems((prev) => updateCartItemQuantity(prev, key, -1));
    },
    removeItem: (key) => {
      setItems((prev) => removeCartItem(prev, key));
    },
    clearCart: () => setItems([]),
    placeOrderInquiry: ({ name, email, city }) => {
      const hasPending = items.some((i) => i.priceInr === null);
      const record: OrderRecord = {
        id: `BV-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        customerName: name.trim(),
        customerEmail: email.trim(),
        city: city.trim(),
        items: items.map((item) => {
          const fresh = ALL_PRODUCTS.find((p) => p.id === item.productId);
          return fresh ? { ...item, priceInr: fresh.priceInr } : item;
        }),
        status: hasPending
          ? 'Release Reservation Logged — Pending Final Price Confirmation'
          : 'Order Confirmed — Preparing Dispatch',
      };
      setOrders((prev) => [record, ...prev]);
      setItems([]);
      return record;
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

// ============================================================================
// ===== AnnouncementBar =====
// ============================================================================
function AnnouncementBar() {
  return (
    <div className="tex w-full h-8 bg-[#0F2820] text-[#EAE6DD] border-b border-[#173D32] flex items-center justify-center px-4">
      <p className="font-display text-xs uppercase whitespace-nowrap">
        MAN MODE ON
      </p>
    </div>
  );
}

// ============================================================================
// ===== BazaVeroLogo =====
// ============================================================================
interface BazaVeroLogoProps {
  variant?: 'primary' | 'reverse' | 'mark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showEstd?: boolean;
  wordmarkOnly?: boolean;
  className?: string;
}

/**
 * Official Baza Vero Brand Mark:
 * - Perched Pacific Baza bird silhouette (clean geometric crest & poised stance)
 * - BAZA VERO wordmark in refined editorial serif (Cormorant Garamond / Le Jour Serif cadence)
 * - ESTD 2026 in Cinzel
 * Never stretched, recoloured outside palette, or placed over busy areas.
 */
function PacificBazaMark({
  color = '#173D32',
  className = 'w-6 h-7',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Perched Pacific Baza bird silhouette with characteristic subtle crest */}
      <path
        d="M27.4 6.2c-1.8 0-3.5.7-4.8 1.9l-2.9-2.2c-.5-.3-1.1.1-.9.7l1.1 3.7c-2.2 2.4-3.4 5.9-3.4 9.7 0 4.1 1.6 7.9 4 10.7l-5.7 13.6c-.2.6.2 1.2.8 1.2h4.6c.4 0 .7-.2.9-.6l3.9-9.7c1 .2 2.1.4 3.2.4 5.6 0 10.1-4.5 10.1-10.2 0-2.7-1-5.1-2.6-7l3.3-2.5c.4-.3.3-1-.2-1.2l-4.4-1.3c-1.3-4.1-3.9-7.2-6.9-7.2zm4.8 12.1c-.7 0-1.3-.6-1.3-1.3s.6-1.3 1.3-1.3 1.3.6 1.3 1.3-.6 1.3-1.3 1.3z"
        fill={color}
      />
      {/* Horizontal architectural perch bar */}
      <rect x="11" y="47.5" width="26" height="1.75" fill={color} />
    </svg>
  );
}

function BazaVeroLogo({
  variant = 'primary',
  size = 'md',
  wordmarkOnly = false,
  className = '',
}: BazaVeroLogoProps) {
  const color = variant === 'reverse' ? '#EAE6DD' : '#173D32';

  if (variant === 'mark') {
    const markSize = size === 'lg' ? 'w-11 h-12' : size === 'sm' ? 'w-5 h-6' : 'w-7 h-8';
    return <PacificBazaMark color={color} className={`${markSize} ${className}`} />;
  }

  // Wordmark-only crop strictly around BAZA VERO (x: 729..1808, y: 881..1044 inside 2048x2048 PNG)
  // Excludes both eagle emblem (x <= 609) and ESTD 2026 (y >= 1107) with 8px transparent margin.
  if (wordmarkOnly) {
    const wordmarkSizeClasses =
      size === 'lg'
        ? 'h-[36px] aspect-[1080/164]'
        : size === 'sm'
        ? 'h-[24px] aspect-[1080/164]'
        : 'h-[28px] lg:h-[32px] aspect-[1080/164]';

    return (
      <span
        className={`relative inline-block overflow-hidden select-none whitespace-nowrap shrink-0 align-middle ${wordmarkSizeClasses} ${className}`}
      >
        <img
          src="/images/brand/logo-light.png"
          alt="BAZA VERO"
          draggable={false}
          className={`absolute max-w-none w-[189.63%] h-[1248.78%] -left-[67.50%] -top-[537.20%] pointer-events-none ${
            variant === 'reverse' ? 'brightness-0 invert opacity-90' : ''
          }`}
        />
      </span>
    );
  }

  // Exact aspect ratio (1560 x 617) framed around the opaque artwork inside the 2048x2048 PNG
  const sizeClasses =
    size === 'xl'
      ? 'h-[76px] w-[192px] sm:h-[92px] sm:w-[233px]'
      : size === 'lg'
      ? 'h-16 w-[162px]'
      : size === 'sm'
      ? 'h-10 w-[101px]'
      : 'h-[50px] w-[126px]';

  return (
    <span
      className={`relative inline-block overflow-hidden select-none whitespace-nowrap shrink-0 align-middle ${sizeClasses} ${className}`}
    >
      <img
        src="/images/brand/logo-light.png"
        alt="BAZA VERO — ESTD 2026"
        draggable={false}
        className={`absolute max-w-none w-[131.28%] h-[331.93%] -left-[15.90%] -top-[113.13%] pointer-events-none ${
          variant === 'reverse' ? 'brightness-0 invert opacity-90' : ''
        }`}
      />
    </span>
  );
}

// ============================================================================
// ===== MegaMenu =====
// ============================================================================
type AppRoute =
  | { page: 'home' }
  | { page: 'collections'; filter?: 'all' | 'shirt' | 'trouser' | 'pair' }
  | { page: 'shirts' }
  | { page: 'trousers' }
  | { page: 'product'; slug: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'account' }
  | { page: 'policy'; topic: 'shipping' | 'returns' | 'privacy' | 'terms' };

interface MegaMenuProps {
  activeMenu: 'collections' | 'shirts' | 'trousers' | null;
  onNavigate: (route: AppRoute) => void;
  onClose: () => void;
}

function MegaMenu({ activeMenu, onNavigate, onClose }: MegaMenuProps) {
  if (!activeMenu) return null;

  const go = (route: AppRoute) => {
    onNavigate(route);
    onClose();
  };

  return (
    <div
      className="hidden md:block absolute left-0 right-0 top-full rounded-b-[18px] overflow-hidden bg-[#EAE6DD] text-[#173D32] border-b border-[#D7D4CB] shadow-lg z-40"
      onMouseLeave={onClose}
    >
      <div className="max-w-[1360px] mx-auto px-8 py-10 grid grid-cols-12 gap-8">
        <div className="col-span-3 border-r border-[#D7D4CB] pr-6">
          <p className="font-display text-sm text-[#567065] mb-4">
            RELEASE 01
          </p>
          <ul className="space-y-3 text-sm">
            <li>
              <button
                type="button"
                onClick={() => go({ page: 'collections', filter: 'all' })}
                className="hover:text-[#A5634B] transition-colors text-left w-full"
              >
                All Release 01 Pieces
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go({ page: 'shirts' })}
                className="hover:text-[#A5634B] transition-colors text-left w-full"
              >
                Modern Loose-Fit Shirts
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go({ page: 'trousers' })}
                className="hover:text-[#A5634B] transition-colors text-left w-full"
              >
                High-Rise Pleated Trousers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go({ page: 'collections', filter: 'pair' })}
                className="hover:text-[#A5634B] transition-colors text-left w-full"
              >
                The Pair System
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go({ page: 'about' })}
                className="hover:text-[#A5634B] transition-colors text-left w-full"
              >
                Brand Story
              </button>
            </li>
          </ul>
        </div>

        <div className="col-span-5">
          <p className="font-display text-sm text-[#567065] mb-4">
            {activeMenu === 'trousers' ? 'FORMAL TROUSERS' : 'THE SIX SHIRT COLOURWAYS'}
          </p>
          {activeMenu === 'trousers' ? (
            <div className="space-y-4">
              {TROUSER_PRODUCTS.map((trouser) => (
                <button
                  key={trouser.id}
                  type="button"
                  onClick={() => go({ page: 'product', slug: trouser.slug })}
                  className="flex items-start gap-4 text-left group w-full p-3 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] hover:border-[#173D32] transition-colors"
                >
                  <span
                    className="w-8 h-8 shrink-0 border border-[#173D32]/20"
                    style={{ backgroundColor: trouser.colourHex }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-lg text-[#173D32] group-hover:text-[#A5634B] transition-colors">
                      {trouser.name}
                    </p>
                    <p className="text-xs text-[#567065] mt-0.5">{trouser.shortDescription}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {SHIRT_PRODUCTS.map((shirt) => (
                <button
                  key={shirt.id}
                  type="button"
                  onClick={() => go({ page: 'product', slug: shirt.slug })}
                  className="flex items-center gap-3 p-2.5 rounded-[18px] text-left border border-transparent hover:border-[#D7D4CB] hover:bg-[#F4F2EE] transition-colors"
                >
                  <span
                    className="w-5 h-5 shrink-0 border border-[#173D32]/20"
                    style={{ backgroundColor: shirt.colourHex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block font-display text-base text-[#173D32]">
                      {shirt.name}
                    </span>
                    <span className="block text-[11px] text-[#567065] truncate">
                      {shirt.subtitle}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-4">
          <div className="relative aspect-[4/3] rounded-[18px] overflow-hidden bg-[#173D32]">
            <img
              src={
                activeMenu === 'shirts'
                  ? CAMPAIGN_ASSETS.spheres.work
                  : activeMenu === 'trousers'
                  ? CAMPAIGN_ASSETS.spheres.city
                  : CAMPAIGN_ASSETS.editorialDirection
              }
              alt="Baza Vero modern formalwear editorial look"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1B16]/85 via-[#0A1B16]/25 to-transparent flex flex-col justify-end p-5">
              <p className="font-display text-lg text-[#EAE6DD]">
                We designed the shirt and trousers to be worn together.
              </p>
              <button
                type="button"
                onClick={() => go({ page: 'collections', filter: 'pair' })}
                className="mt-2 text-xs tracking-[0.18em] uppercase text-[#CEB2A3] hover:text-[#FEFEFE] text-left w-fit"
              >
                Explore The Pair →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ===== Loader =====
// ============================================================================
const EAGLE_LOGO_SRC = '/images/brand/bird-mark-dark.png';
const TAGLINE = 'MAN MODE ON';
const TAGLINE_CHARS = Array.from(TAGLINE);

/**
 * Progressive camera-dolly easing curve: starts almost imperceptibly slow
 * so the emblem stays recognisable, then builds smooth, continuous momentum.
 */
function cameraDollyEase(t: number): number {
  return Math.pow(t, 2.2);
}

/**
 * Computes a zoom scale guaranteed to carry the eagle emblem beyond
 * all four viewport edges across desktop, tablet, and mobile screens.
 */
function computeEdgeClearingScale(logoBoxWidth: number, logoBoxHeight: number): number {
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const safeW = Math.max(120, logoBoxWidth);
  const safeH = Math.max(120, logoBoxHeight);
  // Visible eagle spans ~37% horizontally and ~63% vertically inside the 4096x4096 PNG
  const scaleX = vw / (safeW * 0.3);
  const scaleY = vh / (safeH * 0.45);
  return Math.min(34, Math.max(18, Math.max(scaleX, scaleY) * 2.15));
}

function Loader() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return false;
    return true;
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const forestBgRef = useRef<HTMLDivElement>(null);
  const logoZoomRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (!visible || !rootRef.current || !logoZoomRef.current) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const logoRect = logoZoomRef.current?.getBoundingClientRect();
      const targetZoomScale = computeEdgeClearingScale(
        logoRect?.width ?? 320,
        logoRect?.height ?? 320
      );
      const chars = charRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));

      // Initial GPU-composited states (pure black opening, zero layout thrash)
      gsap.set(forestBgRef.current, { opacity: 0 });
      gsap.set(logoZoomRef.current, {
        opacity: 0,
        scale: 0.91,
        transformOrigin: '47.6% 50.5%',
      });
      gsap.set(taglineRef.current, {
        opacity: 0,
        scale: 1.035,
        transformOrigin: 'center center',
      });
      gsap.set(chars, {
        opacity: 0,
        x: -10,
      });

      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          setVisible(false);
        },
      });

      // 1. Pure black opening hold (0.00s -> 0.45s)
      tl.to({}, { duration: 0.45 });

      // 2. Smooth black -> Forest Night (#0A1B16) transition (0.45s -> 1.40s)
      tl.to(
        forestBgRef.current,
        {
          opacity: 1,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.45
      )
        // 3. Smooth eagle emblem reveal with gentle scale settle (0.55s -> 1.70s)
        .to(
          logoZoomRef.current,
          {
            opacity: 1,
            scale: 1,
            duration: 1.15,
            ease: 'power3.out',
          },
          0.55
        )
        // Match root canvas background to #0A1B16 once Forest Night layer is opaque so exit never flashes black
        .set(rootRef.current, { backgroundColor: '#0A1B16' }, 1.42);

      // 4. Recognition hold (1.70s -> 2.45s)
      // 5. Slow, continuous monumental camera zoom into eagle emblem (2.45s -> 5.45s = 3.0s)
      tl.to(
        logoZoomRef.current,
        {
          scale: targetZoomScale,
          duration: 3.0,
          ease: cameraDollyEase,
        },
        2.45
      );

      // 6. Natural dissolve: gradually fade the enlarged eagle straight into #0A1B16 (3.95s -> 5.35s)
      tl.to(
        logoZoomRef.current,
        {
          opacity: 0,
          duration: 1.4,
          ease: 'power2.inOut',
        },
        3.95
      );

      // 7. Overlapping climax reveal of MAN MODE ON. (4.85s -> 6.10s) — zero blank gap
      tl.to(
        taglineRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 1.25,
          ease: 'power3.out',
        },
        4.85
      ).to(
        chars,
        {
          opacity: 1,
          x: 0,
          duration: 0.72,
          stagger: 0.055,
          ease: 'power3.out',
        },
        4.88
      );

      // 8. Poised hold on completed brand statement (6.10s -> 6.90s)
      // 9. Seamless fade into existing BAZA VERO homepage hero (6.90s -> 7.75s)
      tl.to(
        rootRef.current,
        {
          opacity: 0,
          duration: 0.85,
          ease: 'power2.inOut',
        },
        6.9
      );
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="BAZA VERO — Man Mode On"
      className="fixed inset-0 z-[100] bg-[#000000] overflow-hidden select-none"
    >
      {/* Persistent Forest Night (#0A1B16) canvas */}
      <div
        ref={forestBgRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#0A1B16]"
      />

      {/* Centered Eagle Emblem Stage (dissolves directly into #0A1B16 at zoom peak) */}
      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-6">
        <div
          ref={logoZoomRef}
          className="relative w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] md:w-[380px] md:h-[380px] lg:w-[420px] lg:h-[420px] max-w-[78vw] max-h-[62vh] aspect-square shrink-0 will-change-transform"
        >
          <img
            src={EAGLE_LOGO_SRC}
            alt="BAZA VERO Eagle Emblem"
            width={4096}
            height={4096}
            draggable={false}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-contain block pointer-events-none"
          />
        </div>
      </div>

      {/* Overlapping Brand Statement: GPU-composited left-to-right letter reveal */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-6">
        <p
          ref={taglineRef}
          aria-label={TAGLINE}
          className="font-display font-bold uppercase text-[#EAE6DD] text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-none whitespace-nowrap text-center will-change-transform"
        >
          {TAGLINE_CHARS.map((char, idx) => (
            <span
              key={idx}
              ref={(el) => {
                charRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className={`inline-block will-change-transform${char === '.' ? ' text-[#252729]' : ''}`}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// ===== Navbar =====
// ============================================================================
interface NavbarProps {
  currentRoute: AppRoute;
  scrolled: boolean;
  onNavigate: (route: AppRoute) => void;
}

function Navbar({ currentRoute, scrolled, onNavigate }: NavbarProps) {
  const { summary, openCart, openSearch } = useCart();
  const [activeMega, setActiveMega] = useState<'collections' | 'shirts' | 'trousers' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomeHeroTop = false;

  const headerBg = scrolled || activeMega
    ? 'bg-[#EAE6DD]/98 backdrop-blur-md text-[#173D32] border-b border-[#D7D4CB]'
    : 'bg-[#EAE6DD]/92 backdrop-blur-md text-[#173D32] border-b border-[#D7D4CB]/80';

  const linkClass = 'text-[#173D32] hover:text-[#A5634B]';

  const handleNavClick = (route: AppRoute) => {
    onNavigate(route);
    setActiveMega(null);
    setMobileOpen(false);
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-40">
      <AnnouncementBar />

      <header
        className={`relative transition-colors duration-300 ${headerBg}`}
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 md:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* Left Zone: Desktop Nav Links / Mobile Menu Trigger */}
          <div className="flex items-center min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className={`md:hidden p-2 -ml-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center ${linkClass}`}
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-xs tracking-[0.2em] uppercase font-medium">
              <button
                type="button"
                onClick={() => handleNavClick({ page: 'collections', filter: 'all' })}
                className={`whitespace-nowrap shrink-0 py-2 border-b border-transparent hover:border-current transition-colors ${linkClass}`}
              >
                STORE
              </button>
            </nav>
          </div>

          {/* Centre Zone: Official BAZA VERO Logo */}
          <div className="flex items-center justify-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick({ page: 'home' })}
              aria-label="BAZA VERO Home"
              className="inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A5634B]"
            >
              <span className="inline-flex items-center md:hidden">
                <BazaVeroLogo
                  variant={isHomeHeroTop ? 'reverse' : 'primary'}
                  size="sm"
                  showEstd={true}
                  wordmarkOnly={true}
                />
              </span>
              <span className="hidden md:inline-flex">
                <BazaVeroLogo
                  variant={isHomeHeroTop ? 'reverse' : 'primary'}
                  size="md"
                  showEstd={true}
                  wordmarkOnly={true}
                />
              </span>
            </button>
          </div>

          {/* Right Zone: Search, Account, Shopping Bag */}
          <div className="flex items-center justify-end gap-3 sm:gap-5 font-sans text-xs tracking-[0.18em] uppercase font-medium">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Open Search"
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-1.5 whitespace-nowrap shrink-0 transition-colors ${linkClass}`}
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span className="hidden lg:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ page: 'account' })}
              aria-label="Account"
              className={`hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-1.5 whitespace-nowrap shrink-0 transition-colors ${linkClass}`}
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span className="hidden lg:inline">Account</span>
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping Bag (${summary.totalItems} items)`}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-1.5 whitespace-nowrap shrink-0 transition-colors ${linkClass}`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                Bag ({summary.totalItems})
              </span>
            </button>
          </div>
        </div>

        <MegaMenu
          activeMenu={activeMega}
          onNavigate={handleNavClick}
          onClose={() => setActiveMega(null)}
        />
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1B16] text-[#EAE6DD] flex flex-col justify-between p-6 overflow-y-auto md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-[#173D32]">
              <BazaVeroLogo variant="reverse" size="sm" showEstd={true} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#EAE6DD]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-8 space-y-5">
              <button
                type="button"
                onClick={() => handleNavClick({ page: 'collections', filter: 'all' })}
                className="block w-full text-left font-display text-3xl py-1"
              >
                STORE
              </button>
            </nav>

            <div className="mt-8 pt-6 border-t border-[#173D32]">
              <p className="text-xs tracking-[0.2em] uppercase text-[#809288] mb-4">
                The Six Colourways
              </p>
              <div className="grid grid-cols-2 gap-3">
                {SHIRT_PRODUCTS.map((shirt) => (
                  <button
                    key={shirt.id}
                    type="button"
                    onClick={() => handleNavClick({ page: 'product', slug: shirt.slug })}
                    className="flex items-center gap-2.5 text-left py-2"
                  >
                    <span
                      className="w-3.5 h-3.5 shrink-0 border border-[#EAE6DD]/30"
                      style={{ backgroundColor: shirt.colourHex }}
                      aria-hidden="true"
                    />
                    <span className="font-display text-base">
                      {shirt.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-[#173D32] flex items-center justify-between text-xs text-[#809288]">
            <span>MAN MODE ON</span>
            <button
              type="button"
              onClick={() => handleNavClick({ page: 'account' })}
              className="inline-flex items-center gap-1.5 font-sans tracking-[0.18em] uppercase text-[#EAE6DD] hover:text-[#CEB2A3] transition-colors"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Account</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ===== GarmentPlate =====
// ============================================================================
interface GarmentPlateProps {
  product: Product;
  view?: 'front' | 'back' | 'collar' | 'cuff';
  className?: string;
}

/**
 * Architectural garment colourway plate used strictly as an editable studio placeholder
 * while actual product photography is pending. Never misrepresents AI human photos
 * as official garment fabric or fit photography.
 */
function GarmentPlate({ product, view = 'front', className = '' }: GarmentPlateProps) {
  const fill = product.colourHex;
  const shade = product.colourSecondaryHex;
  const isDarkGarment = isHexDark(fill);
  const seamStroke = isDarkGarment ? 'rgba(234,230,221,0.34)' : 'rgba(23,61,50,0.28)';
  const buttonFill = isDarkGarment ? '#EAE6DD' : '#173D32';

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-between bg-[#F4F2EE] border border-[#D7D4CB]/70 p-6 overflow-hidden select-none ${className}`}
    >
      {/* Top subtle archival index */}
      <div className="w-full flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-[#567065]">
        <span>{product.category === 'shirt' ? 'SHIRT PLATE' : 'TROUSER PLATE'}</span>
        <span>{view.toUpperCase()}</span>
      </div>

      {/* Garment architectural vector elevation */}
      <div className="flex-1 w-full flex items-center justify-center py-4">
        {product.category === 'shirt' ? (
          <ShirtSvg view={view} fill={fill} shade={shade} seamStroke={seamStroke} buttonFill={buttonFill} />
        ) : (
          <TrouserSvg view={view} fill={fill} shade={shade} seamStroke={seamStroke} buttonFill={buttonFill} />
        )}
      </div>

      {/* Bottom tonal swatch & honest placeholder notice */}
      <div className="w-full flex items-center justify-between gap-3 pt-3 border-t border-[#D7D4CB]/70">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-3.5 h-3.5 shrink-0 border border-[#173D32]/25"
            style={{ backgroundColor: fill }}
            aria-hidden="true"
          />
          <span className="text-[11px] tracking-[0.12em] uppercase text-[#252729] truncate">
            {product.colourName}
          </span>
        </div>
        <span className="text-[10px] tracking-[0.12em] uppercase text-[#809288] whitespace-nowrap shrink-0">
          Studio Photo Pending
        </span>
      </div>
    </div>
  );
}

function ShirtSvg({
  view,
  fill,
  shade,
  seamStroke,
  buttonFill,
}: {
  view: 'front' | 'back' | 'collar' | 'cuff';
  fill: string;
  shade: string;
  seamStroke: string;
  buttonFill: string;
}) {
  if (view === 'collar') {
    return (
      <svg viewBox="0 0 240 240" className="w-[74%] max-w-[400px] h-auto" aria-hidden="true">
        <path d="M24 66 L84 36 L156 36 L216 66 L216 218 L24 218 Z" fill={fill} />
        <path d="M84 36 L120 68 L156 36 L142 22 L98 22 Z" fill={shade} stroke={seamStroke} strokeWidth="1.5" />
        <path d="M84 36 L68 78 L112 66 Z" fill={fill} stroke={seamStroke} strokeWidth="1.5" />
        <path d="M156 36 L172 78 L128 66 Z" fill={fill} stroke={seamStroke} strokeWidth="1.5" />
        <rect x="111" y="64" width="18" height="154" fill={shade} opacity="0.45" />
        <line x1="111" y1="64" x2="111" y2="218" stroke={seamStroke} strokeWidth="1.2" />
        <line x1="129" y1="64" x2="129" y2="218" stroke={seamStroke} strokeWidth="1.2" />
        {[82, 122, 162, 200].map((y) => (
          <circle key={y} cx="120" cy={y} r="3.5" fill={buttonFill} />
        ))}
      </svg>
    );
  }

  if (view === 'cuff') {
    return (
      <svg viewBox="0 0 240 240" className="w-[74%] max-w-[400px] h-auto" aria-hidden="true">
        <path d="M68 24 L172 24 L182 152 L58 152 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
        <path d="M58 152 L182 152 L186 206 L54 206 Z" fill={shade} stroke={seamStroke} strokeWidth="1.5" />
        <line x1="120" y1="90" x2="120" y2="152" stroke={seamStroke} strokeWidth="1.4" />
        <circle cx="120" cy="179" r="4" fill={buttonFill} />
        <circle cx="152" cy="179" r="3" fill={buttonFill} opacity="0.7" />
      </svg>
    );
  }

  if (view === 'back') {
    return (
      <svg viewBox="0 0 260 280" className="w-[78%] max-w-[420px] h-auto" aria-hidden="true">
        {/* Sleeves */}
        <path d="M62 50 L20 112 L42 128 L72 90 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
        <path d="M198 50 L240 112 L218 128 L188 90 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
        {/* Loose-fit body */}
        <path d="M62 50 L96 34 L164 34 L198 50 L194 244 Q130 256 66 244 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
        {/* Back yoke & center pleat */}
        <line x1="62" y1="74" x2="198" y2="74" stroke={seamStroke} strokeWidth="1.5" />
        <line x1="124" y1="74" x2="124" y2="180" stroke={seamStroke} strokeWidth="1" strokeDasharray="3 3" />
        <line x1="136" y1="74" x2="136" y2="180" stroke={seamStroke} strokeWidth="1" strokeDasharray="3 3" />
        {/* Collar stand */}
        <path d="M96 34 L164 34 L158 22 L102 22 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 260 280" className="w-[78%] max-w-[420px] h-auto" aria-hidden="true">
      {/* Left and Right Sleeves */}
      <path d="M62 50 L16 146 L40 158 L72 92 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      <path d="M198 50 L244 146 L220 158 L188 92 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      {/* Cuffs */}
      <path d="M16 146 L40 158 L35 172 L11 160 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
      <path d="M244 146 L220 158 L225 172 L249 160 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
      {/* Loose-fit Body */}
      <path
        d="M62 50 L96 34 L130 48 L164 34 L198 50 L192 246 Q130 258 68 246 Z"
        fill={fill}
        stroke={seamStroke}
        strokeWidth="1.2"
      />
      {/* Spread Collar */}
      <path d="M96 34 L82 64 L126 52 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      <path d="M164 34 L178 64 L134 52 Z" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      {/* Clean Placket */}
      <line x1="125" y1="52" x2="125" y2="250" stroke={seamStroke} strokeWidth="1" />
      <line x1="135" y1="52" x2="135" y2="250" stroke={seamStroke} strokeWidth="1" />
      {[68, 98, 128, 158, 188, 218].map((y) => (
        <circle key={y} cx="130" cy={y} r="2.2" fill={buttonFill} />
      ))}
    </svg>
  );
}

function TrouserSvg({
  view,
  fill,
  shade,
  seamStroke,
  buttonFill,
}: {
  view: 'front' | 'back' | 'collar' | 'cuff';
  fill: string;
  shade: string;
  seamStroke: string;
  buttonFill: string;
}) {
  if (view === 'back') {
    return (
      <svg viewBox="0 0 240 280" className="w-[74%] max-w-[400px] h-auto" aria-hidden="true">
        <path d="M68 22 L172 22 L182 256 L136 256 L120 124 L104 256 L58 256 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
        <rect x="68" y="22" width="104" height="16" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
        <line x1="80" y1="62" x2="108" y2="62" stroke={seamStroke} strokeWidth="1.5" />
        <line x1="132" y1="62" x2="160" y2="62" stroke={seamStroke} strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 280" className="w-[74%] max-w-[400px] h-auto" aria-hidden="true">
      {/* High-rise tailored trouser silhouette */}
      <path d="M68 22 L172 22 L184 256 L136 256 L120 120 L104 256 L56 256 Z" fill={fill} stroke={seamStroke} strokeWidth="1.2" />
      {/* Extended high-rise waistband */}
      <rect x="68" y="22" width="104" height="18" fill={shade} stroke={seamStroke} strokeWidth="1.2" />
      <circle cx="122" cy="31" r="2.6" fill={buttonFill} />
      {/* Double front pleats */}
      <line x1="92" y1="40" x2="86" y2="112" stroke={seamStroke} strokeWidth="1.4" />
      <line x1="102" y1="40" x2="98" y2="102" stroke={seamStroke} strokeWidth="1.1" />
      <line x1="148" y1="40" x2="154" y2="112" stroke={seamStroke} strokeWidth="1.4" />
      <line x1="138" y1="40" x2="142" y2="102" stroke={seamStroke} strokeWidth="1.1" />
      {/* Center leg creases */}
      <line x1="86" y1="112" x2="80" y2="254" stroke={seamStroke} strokeWidth="1" strokeDasharray="4 3" />
      <line x1="154" y1="112" x2="160" y2="254" stroke={seamStroke} strokeWidth="1" strokeDasharray="4 3" />
    </svg>
  );
}

function isHexDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

// ============================================================================
// ===== HangingGarmentSvg =====
// ============================================================================
interface HangingGarmentSvgProps {
  product: Product;
  face: 'side' | 'front' | 'back';
  className?: string;
}

/**
 * Tailored hanging garment artwork with brushed steel hook curled over the rail,
 * dark walnut/forest architectural hanger bar, and accurate side/front/back elevations
 * for Baza Vero loose-fit formal shirts and high-rise pleated trousers.
 */
function HangingGarmentSvg({ product, face, className = '' }: HangingGarmentSvgProps) {
  const fill = product.colourHex;
  const shade = product.colourSecondaryHex;
  const isDark = isHexDark(fill);
  const seam = isDark ? 'rgba(234,230,221,0.34)' : 'rgba(23,61,50,0.28)';
  const button = isDark ? '#EAE6DD' : '#173D32';
  const wood = '#3B2820';
  const woodHighlight = '#5B4034';
  const hookMetal = '#7A7D7B';

  if (face === 'side') {
    if (product.category === 'trouser') {
      return (
        <svg viewBox="0 0 110 340" className={`w-full h-full ${className}`} aria-hidden="true">
          {/* Hook curling over rail */}
          <path
            d="M55 4 C64 4 68 12 64 19 C60 25 55 28 55 34"
            fill="none"
            stroke={hookMetal}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Clamp bar hanger */}
          <rect x="34" y="34" width="42" height="10" rx="2" fill={wood} />
          <line x1="36" y1="37" x2="74" y2="37" stroke={woodHighlight} strokeWidth="1.2" />
          {/* Side-profile high-rise pleated trouser drape */}
          <path
            d="M36 44 L74 44 L78 145 L72 326 L38 326 L35 145 Z"
            fill={fill}
            stroke={seam}
            strokeWidth="1.1"
          />
          {/* Side crease & fold */}
          <path d="M55 44 L53 326" stroke={shade} strokeWidth="2.5" opacity="0.55" />
          <line x1="62" y1="48" x2="62" y2="322" stroke={seam} strokeWidth="1" strokeDasharray="4 4" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 110 340" className={`w-full h-full ${className}`} aria-hidden="true">
        {/* Hook curling over rail */}
        <path
          d="M55 4 C64 4 68 12 64 19 C60 25 55 28 55 34"
          fill="none"
          stroke={hookMetal}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Side shoulder hanger profile */}
        <path d="M44 40 Q55 32 66 40 L72 52 L38 52 Z" fill={wood} />
        {/* Side-profile hanging formal shirt (collar, shoulder drape, sleeve fold, curved hem) */}
        <path
          d="M42 42 L68 42 L76 74 L74 268 Q56 278 36 266 L34 74 Z"
          fill={fill}
          stroke={seam}
          strokeWidth="1.1"
        />
        {/* Side collar profile */}
        <path d="M44 36 L66 36 L68 50 L42 50 Z" fill={shade} stroke={seam} strokeWidth="1" />
        {/* Vertical sleeve & drape shadow */}
        <path d="M46 66 L64 66 L66 254 L44 254 Z" fill={shade} opacity="0.45" />
        <line x1="55" y1="68" x2="55" y2="262" stroke={seam} strokeWidth="1" />
      </svg>
    );
  }

  if (product.category === 'trouser') {
    return (
      <svg viewBox="0 0 240 340" className={`w-full h-full ${className}`} aria-hidden="true">
        {/* Hanger hook */}
        <path
          d="M120 4 C131 4 137 14 131 23 C126 30 120 33 120 40"
          fill="none"
          stroke={hookMetal}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Clamp hanger bar */}
        <rect x="64" y="40" width="112" height="11" rx="2" fill={wood} />
        <line x1="68" y1="43" x2="172" y2="43" stroke={woodHighlight} strokeWidth="1.2" />
        {/* Clamp clips */}
        <rect x="74" y="47" width="10" height="9" fill="#5A5D5B" />
        <rect x="156" y="47" width="10" height="9" fill="#5A5D5B" />
        {/* High-rise pleated trouser body */}
        <path
          d="M72 54 L168 54 L178 326 L134 326 L120 172 L106 326 L62 326 Z"
          fill={fill}
          stroke={seam}
          strokeWidth="1.2"
        />
        {/* Extended waistband */}
        <rect x="72" y="54" width="96" height="18" fill={shade} stroke={seam} strokeWidth="1.1" />
        {face === 'front' ? (
          <>
            <circle cx="122" cy="63" r="2.4" fill={button} />
            <line x1="94" y1="72" x2="88" y2="150" stroke={seam} strokeWidth="1.3" />
            <line x1="104" y1="72" x2="100" y2="138" stroke={seam} strokeWidth="1" />
            <line x1="146" y1="72" x2="152" y2="150" stroke={seam} strokeWidth="1.3" />
            <line x1="136" y1="72" x2="140" y2="138" stroke={seam} strokeWidth="1" />
            <line x1="88" y1="150" x2="82" y2="324" stroke={seam} strokeWidth="1" strokeDasharray="4 4" />
            <line x1="152" y1="150" x2="158" y2="324" stroke={seam} strokeWidth="1" strokeDasharray="4 4" />
          </>
        ) : (
          <>
            <line x1="82" y1="92" x2="108" y2="92" stroke={seam} strokeWidth="1.5" />
            <line x1="132" y1="92" x2="158" y2="92" stroke={seam} strokeWidth="1.5" />
            <line x1="120" y1="72" x2="120" y2="172" stroke={seam} strokeWidth="1.1" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 260 340" className={`w-full h-full ${className}`} aria-hidden="true">
      {/* Hanger hook curled onto rail */}
      <path
        d="M130 4 C141 4 147 14 141 23 C136 30 130 33 130 40"
        fill="none"
        stroke={hookMetal}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Sculpted architectural wood hanger */}
      <path
        d="M130 38 L52 68 Q46 71 50 76 L72 78 L130 56 L188 78 L210 76 Q214 71 208 68 Z"
        fill={wood}
      />
      <path d="M130 42 L62 68 L130 52 L198 68 Z" fill={woodHighlight} opacity="0.55" />

      {/* Sleeves */}
      <path d="M62 72 L22 184 L46 196 L74 114 Z" fill={shade} stroke={seam} strokeWidth="1.1" />
      <path d="M198 72 L238 184 L214 196 L186 114 Z" fill={shade} stroke={seam} strokeWidth="1.1" />
      {/* Cuffs */}
      <path d="M22 184 L46 196 L41 210 L17 198 Z" fill={fill} stroke={seam} strokeWidth="1.1" />
      <path d="M238 184 L214 196 L219 210 L243 198 Z" fill={fill} stroke={seam} strokeWidth="1.1" />

      {/* Loose-fit formal shirt body */}
      <path
        d="M62 72 L98 54 L130 66 L162 54 L198 72 L192 284 Q130 296 68 284 Z"
        fill={fill}
        stroke={seam}
        strokeWidth="1.2"
      />

      {face === 'front' ? (
        <>
          {/* Collar */}
          <path d="M98 54 L84 86 L126 72 Z" fill={shade} stroke={seam} strokeWidth="1.1" />
          <path d="M162 54 L176 86 L134 72 Z" fill={shade} stroke={seam} strokeWidth="1.1" />
          {/* Clean front placket */}
          <line x1="125" y1="72" x2="125" y2="288" stroke={seam} strokeWidth="1" />
          <line x1="135" y1="72" x2="135" y2="288" stroke={seam} strokeWidth="1" />
          {[90, 122, 154, 186, 218, 250].map((y) => (
            <circle key={y} cx="130" cy={y} r="2.2" fill={button} />
          ))}
        </>
      ) : (
        <>
          {/* Back collar stand & yoke */}
          <path d="M98 54 L162 54 L156 42 L104 42 Z" fill={shade} stroke={seam} strokeWidth="1.1" />
          <line x1="64" y1="96" x2="196" y2="96" stroke={seam} strokeWidth="1.4" />
          <line x1="124" y1="96" x2="124" y2="205" stroke={seam} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="136" y1="96" x2="136" y2="205" stroke={seam} strokeWidth="1" strokeDasharray="3 3" />
        </>
      )}
    </svg>
  );
}

// ============================================================================
// ===== InteractiveWardrobe =====
// ============================================================================
const ALL_WARDROBE_URLS = collectAllWardrobeUrls(ALL_PRODUCTS);
const INITIAL_CRITICAL_URLS = buildWardrobePreloadPlan(
  ALL_PRODUCTS,
  ALL_PRODUCTS[0].id,
  'front'
).criticalVisible;

interface WardrobeGarmentFaceProps {
  url?: string;
  entry?: ImageLoadEntry;
  alt: string;
  product: Product;
  face: 'front' | 'back' | 'side';
  isPriority: boolean;
  dropShadowClass: string;
}

function WardrobeGarmentFace({
  url,
  entry,
  alt,
  product,
  face,
  isPriority,
  dropShadowClass,
}: WardrobeGarmentFaceProps) {
  if (!url) {
    return <HangingGarmentSvg product={product} face={face} />;
  }

  if (entry?.status === 'ready') {
    return (
      <img
        src={url}
        alt={alt}
        width={entry.width > 0 ? entry.width : undefined}
        height={entry.height > 0 ? entry.height : undefined}
        decoding="sync"
        loading="eager"
        fetchPriority={isPriority ? 'high' : 'auto'}
        draggable={false}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-contain object-top ${dropShadowClass} pointer-events-none opacity-100 transition-opacity duration-300 ease-out`}
      />
    );
  }

  if (entry?.status === 'error') {
    return (
      <div
        role="img"
        aria-label={`${product.name} image unavailable`}
        className="w-full h-full flex flex-col items-center justify-center rounded-[12px] border border-[#173D32]/15 bg-[#F4F2EE]/65 px-2 text-center pointer-events-none"
      >
        <span
          className="w-4 h-4 rounded-full border border-[#173D32]/20 shrink-0"
          style={{ backgroundColor: product.colourHex }}
          aria-hidden="true"
        />
        {face !== 'side' && (
          <span className="mt-2 font-display text-xs text-[#173D32]/70 uppercase">
            {product.name}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="w-full h-full rounded-[12px] bg-[#D7D4CB]/30 pointer-events-none"
    />
  );
}

interface InteractiveWardrobeProps {
  onNavigate: (route: AppRoute) => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  accumDx: number;
  stepped: boolean;
  active: boolean;
  lockedAxis: 'x' | 'y' | null;
}

const DRAG_STEP_PX = 52;
const FLICK_STEP_PX = 24;
const WHEEL_STEP_PX = 44;
const WHEEL_COOLDOWN_MS = 150;
const SLIDE_HOVER_GUARD_MS = 540;
const HOVER_MOVE_THRESHOLD_PX = 12;

function InteractiveWardrobe({ onNavigate }: InteractiveWardrobeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const railAreaRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const didDragRef = useRef(false);
  const lastInputWasKeyboardRef = useRef(false);
  const lastMousePosRef = useRef<{ x: number; y: number } | null>(null);
  const slideAnchorPointerRef = useRef<{ x: number; y: number } | null>(null);
  const suppressHoverUntilRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const lastWheelStepAtRef = useRef(0);
  const swingRefs = useRef<Array<HTMLDivElement | null>>([]);
  const anglesRef = useRef<Array<{ angle: number; velocity: number }>>(
    ALL_PRODUCTS.map(() => ({ angle: 0, velocity: 0 }))
  );
  const rafRunningRef = useRef(false);
  const lastFrameRef = useRef(0);

  const [containerSize, setContainerSize] = useState({ width: 1280, height: 480 });
  const [sectionBounds, setSectionBounds] = useState({
    width: 1440,
    height: 900,
    railOffsetTop: 215,
  });
  const [selection, setSelection] = useState<WardrobeSelectionState>(() => ({
    activeProductId: ALL_PRODUCTS[0].id,
    viewSide: 'front',
  }));
  const [imageStates, setImageStates] = useState<Record<string, ImageLoadEntry>>(() =>
    getImageSnapshotMap(ALL_WARDROBE_URLS)
  );
  const entranceSwungRef = useRef(false);

  const initialReady = useMemo(
    () => areUrlsSettled(INITIAL_CRITICAL_URLS, imageStates),
    [imageStates]
  );

  const { product: activeProduct, index: activeIndex } = useMemo(
    () => resolveActiveProduct(ALL_PRODUCTS, selection.activeProductId),
    [selection.activeProductId]
  );
  const viewSide = selection.viewSide;

  const activeProductIdRef = useRef(activeProduct.id);
  activeProductIdRef.current = activeProduct.id;
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Measure wardrobe rail container and outer section bounds so stitch marks never touch garments
  useEffect(() => {
    const el = railAreaRef.current;
    const sec = sectionRef.current;
    if (!el || !sec) return;
    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setContainerSize({ width: w, height: h });
      }
      const secRect = sec.getBoundingClientRect();
      const railRect = el.getBoundingClientRect();
      if (secRect.width > 0 && secRect.height > 0) {
        setSectionBounds({
          width: secRect.width,
          height: secRect.height,
          railOffsetTop: railRect.top - secRect.top,
        });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    ro.observe(sec);
    return () => ro.disconnect();
  }, []);

  // Track whether focus shifts originate from keyboard vs pointer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Tab' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'Enter' ||
        e.key === ' '
      ) {
        lastInputWasKeyboardRef.current = true;
      }
    };
    const onPointerDown = () => {
      lastInputWasKeyboardRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, []);

  const maxByHeight = Math.max(200, containerSize.height - 82);
  const maxByWidth =
    containerSize.width < 460
      ? 244
      : containerSize.width < 768
      ? 305
      : containerSize.width < 1100
      ? 365
      : 420;
  // Reduce wardrobe garment size by 10% from original proportions
  const garmentHeight = Math.round(Math.min(maxByHeight, maxByWidth) * 0.9);
  const frontWidth = Math.round(garmentHeight * 0.72);
  const sideWidth = Math.round(garmentHeight * 0.30);
  const railTop = Math.max(
    24,
    Math.round((containerSize.height - garmentHeight * 1.09) * 0.42)
  );
  const railBarOffset = Math.max(6, Math.round(garmentHeight * 0.022));

  const layout = useMemo(
    () =>
      computeRailPositions({
        containerWidth: containerSize.width,
        garmentCount: ALL_PRODUCTS.length,
        frontWidth,
        sideWidth,
        activeIndex,
      }),
    [containerSize.width, frontWidth, sideWidth, activeIndex]
  );

  // Strict non-overlapping stitch-mark corridors above the rail/brackets and below the lowest hem

  // Pendulum swing animation loop
  const kickPendulum = useCallback(() => {
    if (prefersReduced || rafRunningRef.current) return;
    rafRunningRef.current = true;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastFrameRef.current) / 1000 || 0.016;
      lastFrameRef.current = now;
      let anyMoving = false;

      anglesRef.current.forEach((st, idx) => {
        const next = stepPendulum(st, dt);
        anglesRef.current[idx] = next;
        const node = swingRefs.current[idx];
        if (node) {
          node.style.transform = `rotate(${next.angle.toFixed(3)}deg)`;
        }
        if (next.angle !== 0 || next.velocity !== 0) {
          anyMoving = true;
        }
      });

      if (anyMoving) {
        requestAnimationFrame(tick);
      } else {
        rafRunningRef.current = false;
      }
    };

    requestAnimationFrame(tick);
  }, [prefersReduced]);

  const impulseGarment = useCallback(
    (index: number, strength: number) => {
      if (prefersReduced) return;
      if (anglesRef.current[index]) {
        anglesRef.current[index].velocity += strength;
      }
      kickPendulum();
    },
    [kickPendulum, prefersReduced]
  );

  // Subscribe to persistent decoded-image cache and kick off tiered preloading
  useEffect(() => {
    const sync = () => {
      setImageStates(getImageSnapshotMap(ALL_WARDROBE_URLS));
    };
    const unsubscribe = subscribeImageCache(sync);
    startWardrobePreload(ALL_PRODUCTS, activeProductIdRef.current, viewSide);
    sync();
    return unsubscribe;
    // Intentionally run once on mount; selection updates promote priorities separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Promote active garment's current face, opposite face, and neighbors immediately on change
  useEffect(() => {
    prioritizeWardrobeSelection(ALL_PRODUCTS, activeProduct.id, viewSide);
  }, [activeProduct.id, viewSide]);

  // Subtle entrance swing right when the decoded wardrobe garments are revealed
  useEffect(() => {
    if (!initialReady || entranceSwungRef.current || prefersReduced) return;
    entranceSwungRef.current = true;
    ALL_PRODUCTS.forEach((_, idx) => {
      anglesRef.current[idx].velocity = (idx % 2 === 0 ? 1 : -1) * (9 + idx * 1.2);
    });
    kickPendulum();
  }, [initialReady, kickPendulum, prefersReduced]);

  const markSlideTransition = useCallback((anchorX?: number, anchorY?: number) => {
    suppressHoverUntilRef.current = performance.now() + SLIDE_HOVER_GUARD_MS;
    if (anchorX !== undefined && anchorY !== undefined) {
      slideAnchorPointerRef.current = { x: anchorX, y: anchorY };
    } else if (lastMousePosRef.current) {
      slideAnchorPointerRef.current = { ...lastMousePosRef.current };
    } else {
      slideAnchorPointerRef.current = null;
    }
  }, []);

  const selectGarmentById = useCallback(
    (productId: string, pointerPos?: { x: number; y: number }) => {
      if (productId === activeProductIdRef.current) return;
      const prevIdx = activeIndexRef.current;
      const nextIdx = ALL_PRODUCTS.findIndex((p) => p.id === productId);
      if (nextIdx < 0) return;

      activeProductIdRef.current = productId;
      activeIndexRef.current = nextIdx;
      markSlideTransition(pointerPos?.x, pointerPos?.y);

      setSelection((prev) => selectProductById(ALL_PRODUCTS, prev, productId));
      const dir = nextIdx >= prevIdx ? 1 : -1;
      impulseGarment(nextIdx, dir * 16);
    },
    [impulseGarment, markSlideTransition]
  );

  const handleStep = useCallback(
    (delta: number, pointerPos?: { x: number; y: number }) => {
      const preview = stepSelectedProduct(
        ALL_PRODUCTS,
        { activeProductId: activeProductIdRef.current, viewSide: 'front' },
        delta
      );
      if (!preview.nextProduct) return;

      activeProductIdRef.current = preview.nextProduct.id;
      activeIndexRef.current = preview.nextIndex;
      markSlideTransition(pointerPos?.x, pointerPos?.y);

      setSelection(preview.state);
      impulseGarment(preview.nextIndex, delta * 18);
    },
    [impulseGarment, markSlideTransition]
  );

  const handleSideToggle = useCallback(
    (side: GarmentViewSide) => {
      if (side === viewSide) return;
      const idx = activeIndexRef.current;
      setSelection((prev) => toggleSelectedViewSide(prev, side));
      impulseGarment(idx, side === 'back' ? 12 : -12);
    },
    [impulseGarment, viewSide]
  );

  const handleGarmentPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, productId: string) => {
      const pointerPos = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'mouse') {
        lastMousePosRef.current = pointerPos;
      }
      if (
        !shouldTriggerHoverSelect({
          pointerType: e.pointerType,
          isDragging: Boolean(dragRef.current?.active),
          nowMs: performance.now(),
          suppressUntilMs: suppressHoverUntilRef.current,
          pointerX: pointerPos.x,
          pointerY: pointerPos.y,
          anchor: slideAnchorPointerRef.current,
          moveThresholdPx: HOVER_MOVE_THRESHOLD_PX,
        })
      ) {
        return;
      }
      selectGarmentById(productId, pointerPos);
    },
    [selectGarmentById]
  );

  const handleGarmentClick = (product: Product) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (product.id === activeProduct.id) {
      onNavigate({ page: 'product', slug: product.slug });
    } else {
      selectGarmentById(product.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  // Horizontal trackpad / wheel navigation on the rail
  useEffect(() => {
    const el = railAreaRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) {
        return;
      }
      e.preventDefault();
      const now = performance.now();
      wheelAccumRef.current += e.deltaX;

      if (
        Math.abs(wheelAccumRef.current) >= WHEEL_STEP_PX &&
        now - lastWheelStepAtRef.current >= WHEEL_COOLDOWN_MS
      ) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        lastWheelStepAtRef.current = now;
        handleStep(dir, { x: e.clientX, y: e.clientY });
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [handleStep]);

  // Unified pointer drag / touch swipe along the wardrobe rail
  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;

      const totalDx = e.clientX - drag.startX;
      const totalDy = e.clientY - drag.startY;
      const dx = e.clientX - drag.lastX;
      drag.lastX = e.clientX;

      if (!drag.lockedAxis) {
        if (Math.abs(totalDx) < 8 && Math.abs(totalDy) < 8) {
          return;
        }
        if (Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
          drag.lockedAxis = 'y';
          dragRef.current = null;
          return;
        }
        drag.lockedAxis = 'x';
        drag.active = true;
        didDragRef.current = true;
      }

      if (drag.lockedAxis === 'x') {
        if (Math.abs(dx) > 1) {
          impulseGarment(activeIndexRef.current, dx * 0.35);
        }
        drag.accumDx += dx;
        while (Math.abs(drag.accumDx) >= DRAG_STEP_PX) {
          const delta = drag.accumDx < 0 ? 1 : -1;
          drag.accumDx += drag.accumDx < 0 ? DRAG_STEP_PX : -DRAG_STEP_PX;
          drag.stepped = true;
          handleStep(delta, { x: e.clientX, y: e.clientY });
        }
      }
    };

    const handleWindowPointerEnd = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;

      if (e.pointerType === 'mouse') {
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
      }

      if (
        e.type === 'pointerup' &&
        drag.lockedAxis === 'x' &&
        !drag.stepped &&
        Math.abs(e.clientX - drag.startX) >= FLICK_STEP_PX
      ) {
        handleStep(e.clientX - drag.startX < 0 ? 1 : -1, { x: e.clientX, y: e.clientY });
      } else if (drag.lockedAxis === 'x') {
        markSlideTransition(e.clientX, e.clientY);
      }

      dragRef.current = null;
      if (didDragRef.current) {
        window.setTimeout(() => {
          didDragRef.current = false;
        }, 0);
      }
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  }, [handleStep, impulseGarment, markSlideTransition]);

  const handleRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      accumDx: 0,
      stepped: false,
      active: false,
      lockedAxis: null,
    };
  };

  // Gentle pendulum brush when sweeping mouse across idle rail
  const handleRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    }
    if (dragRef.current?.active) return;
    if (e.pointerType === 'mouse' && Math.abs(e.movementX) > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const pointerX = e.clientX - rect.left;
      layout.items.forEach((pos, idx) => {
        const dist = Math.abs(pointerX - pos.centerX);
        if (dist < frontWidth * 0.85) {
          impulseGarment(idx, e.movementX * 0.25 * (1 - dist / (frontWidth * 0.85)));
        }
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="BAZA VERO Interactive Wardrobe Showroom"
      onKeyDown={handleKeyDown}
      className="relative isolate z-0 w-full pt-[96px] md:pt-[104px] min-h-screen lg:min-h-[min(100dvh,1040px)] flex flex-col justify-between overflow-x-clip select-none text-[#173D32]"
      style={{
        background:
          'radial-gradient(110% 88% at 50% 42%, #F4F2EE 0%, #EAE6DD 62%, #DDD8CD 100%)',
      }}
    >
      <div aria-hidden="true" className="tex pointer-events-none absolute inset-0 bg-[#EAE6DD] mix-blend-multiply opacity-60" />

      {/* Top Showroom Heading */}
      <div className="relative z-[2] w-full mx-auto px-3 sm:px-5 pt-4 sm:pt-5 pb-2 text-center">
        <h2 className="type-h1 font-display text-[clamp(2.25rem,10.5vw,3.5rem)] sm:text-[clamp(2.75rem,6.0vw,7.6rem)] leading-[1] uppercase text-[#173D32]">
          Dress well for your work.
        </h2>
      </div>

      {/* Horizontal Clothing Rail Stage (Drag, Swipe, Wheel, or Click) */}
      <div className="relative z-[2] w-full max-w-[1440px] mx-auto flex-1 min-h-[300px] sm:min-h-[380px] flex flex-col">
        <div
          ref={railAreaRef}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          className="relative w-full flex-1 min-h-[300px] sm:min-h-[380px] flex items-center overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
          role="list"
          aria-label="Hanging Baza Vero garments"
        >
          {/* Wall-mounted Brushed Metallic Rail */}
          <div
            aria-hidden="true"
            style={{
              left: `${layout.railLeft}px`,
              width: `${layout.railWidth}px`,
              top: `${railTop + railBarOffset}px`,
            }}
            className="absolute h-[7px] rounded-full z-[2] pointer-events-none"
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  'linear-gradient(180deg, #FEFEFE 0%, #EAE6DD 20%, #9E9B94 48%, #5F5E59 68%, #A8A59E 88%, #77746E 100%)',
                boxShadow:
                  '0 2px 4px rgba(10,27,22,0.22), 0 22px 20px -10px rgba(10,27,22,0.24)',
              }}
            />
            {/* Left & Right Wall Brackets with Screws */}
            <span
              className="absolute left-3 -top-[10px] w-[14px] h-[27px] rounded-[2px] border border-[#567065]/30"
              style={{
                background:
                  'radial-gradient(circle at 50% 22%, #474743 0 1.4px, #F4F2EE 1.8px 2.5px, transparent 3px), radial-gradient(circle at 50% 78%, #474743 0 1.4px, #F4F2EE 1.8px 2.5px, transparent 3px), linear-gradient(90deg, #9C9A93, #E6E3DC 45%, #8D8B84)',
                boxShadow: '0 4px 6px -2px rgba(10,27,22,0.32)',
              }}
            />
            <span
              className="absolute right-3 -top-[10px] w-[14px] h-[27px] rounded-[2px] border border-[#567065]/30"
              style={{
                background:
                  'radial-gradient(circle at 50% 22%, #474743 0 1.4px, #F4F2EE 1.8px 2.5px, transparent 3px), radial-gradient(circle at 50% 78%, #474743 0 1.4px, #F4F2EE 1.8px 2.5px, transparent 3px), linear-gradient(90deg, #9C9A93, #E6E3DC 45%, #8D8B84)',
                boxShadow: '0 4px 6px -2px rgba(10,27,22,0.32)',
              }}
            />
          </div>

          {/* Subtle neutral rail shimmer while initial visible garments finish decoding */}
          {!initialReady && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[1] flex items-start justify-center"
            >
              <div
                style={{
                  top: `${railTop + railBarOffset + 10}px`,
                  height: `${Math.round(garmentHeight * 0.88)}px`,
                  width: `${Math.max(frontWidth + sideWidth * 2, Math.round(layout.railWidth * 0.72))}px`,
                }}
                className="relative rounded-[18px] bg-gradient-to-b from-[#D7D4CB]/38 via-[#D7D4CB]/18 to-transparent"
              />
            </div>
          )}

          {/* Hanging Garments (revealed smoothly once initial visible set is fully decoded) */}
          <div
            data-wardrobe-ready={initialReady ? 'true' : 'false'}
            className={`absolute inset-0 z-[10] transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              initialReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {ALL_PRODUCTS.map((product, idx) => {
              const pos = layout.items[idx] ?? { centerX: 0, zIndex: 10, isFront: false };
              const isFront = pos.isFront;
              const isSelected = product.id === activeProduct.id;
              const imgs = product.wardrobeImages;
              const sideEntry = imgs?.side ? imageStates[imgs.side] : undefined;
              const frontEntry = imgs?.front ? imageStates[imgs.front] : undefined;
              const backEntry = imgs?.back ? imageStates[imgs.back] : undefined;

              return (
                <button
                  key={product.id}
                  type="button"
                  role="listitem"
                  aria-label={
                    isSelected
                      ? `Open ${product.name} product page`
                      : `Select ${product.name}`
                  }
                  aria-pressed={isSelected}
                  onPointerEnter={(e) => handleGarmentPointerEnter(e, product.id)}
                  onFocus={() => {
                    if (lastInputWasKeyboardRef.current) {
                      selectGarmentById(product.id);
                    }
                  }}
                  onClick={() => handleGarmentClick(product)}
                  style={{
                    width: `${frontWidth}px`,
                    height: `${garmentHeight}px`,
                    top: `${railTop}px`,
                    transform: `translate3d(${(pos.centerX - frontWidth / 2).toFixed(1)}px, ${
                      isFront ? '6px' : '0px'
                    }, 0) scale(${isFront ? 1.09 : 0.91})`,
                    zIndex: pos.zIndex,
                    opacity: isFront ? 1 : 0.88,
                    transition:
                      'transform 520ms cubic-bezier(0.65, 0, 0.35, 1), opacity 320ms ease',
                  }}
                  className="absolute left-0 origin-top focus-visible:outline-2 focus-visible:outline-[#173D32] cursor-pointer"
                >
                  {/* Pendulum Swinging Container */}
                  <div
                    ref={(el) => {
                      swingRefs.current[idx] = el;
                    }}
                    style={{ transformOrigin: '50% 2%', perspective: '1200px' }}
                    className="relative w-full h-full will-change-transform"
                  >
                    {/* Side-Profile Resting Face */}
                    <div
                      style={{
                        width: `${Math.round(sideWidth * 1.18)}px`,
                        marginLeft: `${-Math.round(sideWidth * 1.18) / 2}px`,
                        backfaceVisibility: 'hidden',
                        transform: isFront ? 'rotateY(90deg)' : 'rotateY(0deg)',
                        opacity: isFront ? 0 : 1,
                        transition: isFront
                          ? 'transform 240ms cubic-bezier(0.4, 0, 1, 1), opacity 180ms linear 40ms'
                          : 'transform 320ms cubic-bezier(0.3, 0, 0.6, 1) 200ms, opacity 200ms linear 220ms',
                      }}
                      className="absolute top-0 left-1/2 h-full"
                    >
                      <WardrobeGarmentFace
                        url={imgs?.side}
                        entry={sideEntry}
                        alt={`${product.name} hanging side view`}
                        product={product}
                        face="side"
                        isPriority={!isFront}
                        dropShadowClass="drop-shadow-[5px_12px_10px_rgba(10,27,22,0.18)]"
                      />
                    </div>

                    {/* Front / Back Active Face with true two-sided 3D flip */}
                    <div
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: isFront
                          ? `rotateY(${viewSide === 'back' && isSelected ? 180 : 0}deg)`
                          : 'rotateY(-90deg)',
                        opacity: isFront ? 1 : 0,
                        transition: isFront
                          ? 'transform 460ms cubic-bezier(0.22, 0.8, 0.3, 1) 80ms, opacity 200ms linear 100ms'
                          : 'transform 240ms cubic-bezier(0.4, 0, 1, 1), opacity 160ms linear',
                      }}
                      className="absolute inset-0"
                    >
                      {/* Front Face (0 deg) */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(0deg)',
                        }}
                        className="absolute inset-0"
                      >
                        <WardrobeGarmentFace
                          url={imgs?.front}
                          entry={frontEntry}
                          alt={`${product.name} front`}
                          product={product}
                          face="front"
                          isPriority={isFront && viewSide === 'front'}
                          dropShadowClass="drop-shadow-[8px_18px_14px_rgba(10,27,22,0.22)]"
                        />
                      </div>

                      {/* Back Face (180 deg) */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                        className="absolute inset-0"
                      >
                        <WardrobeGarmentFace
                          url={imgs?.back}
                          entry={backEntry}
                          alt={`${product.name} back`}
                          product={product}
                          face="back"
                          isPriority={isFront && viewSide === 'back'}
                          dropShadowClass="drop-shadow-[8px_18px_14px_rgba(10,27,22,0.22)]"
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Selected Garment Bar: ONLY Product Name + FRONT / BACK */}
      <div className="relative z-[2] px-6 sm:px-10 pb-6 sm:pb-8 pt-4 sm:pt-5 flex flex-col items-center justify-center gap-3 text-center">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'product', slug: activeProduct.slug })}
          className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-none text-[#173D32] hover:text-[#567065] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173D32]"
        >
          {activeProduct.name}
        </button>

        <div
          role="group"
          aria-label="Garment view"
          className="inline-flex items-center rounded-[18px] overflow-hidden border border-[#173D32]/35 bg-[#F4F2EE]/85 p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewSide === 'front'}
            onClick={(e) => {
              e.stopPropagation();
              handleSideToggle('front');
            }}
            className={`px-4 py-1.5 rounded-l-[16px] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewSide === 'front'
                ? 'bg-[#173D32] text-[#EAE6DD]'
                : 'text-[#173D32] hover:bg-[#D7D4CB]/60'
            }`}
          >
            FRONT
          </button>
          <button
            type="button"
            aria-pressed={viewSide === 'back'}
            onClick={(e) => {
              e.stopPropagation();
              handleSideToggle('back');
            }}
            className={`px-4 py-1.5 rounded-r-[16px] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewSide === 'back'
                ? 'bg-[#173D32] text-[#EAE6DD]'
                : 'text-[#173D32] hover:bg-[#D7D4CB]/60'
            }`}
          >
            BACK
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== WardrobeTransitionCta =====
// ============================================================================
const TARGET_SECTION_SELECTOR = '#the-pair';

function WardrobeTransitionCta() {
  const prefersReduced = useReducedMotion();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToElement(TARGET_SECTION_SELECTOR);
  };

  return (
    <section
      aria-label="Explore next chapter"
      className="relative w-full text-[#EAE6DD]"
      style={{ background: 'linear-gradient(to bottom, #DAD4C8 0%, #8F867A 14%, #4A433B 30%, #2A251F 55%, #16120F 80%, #0C0A08 100%)' }}
    >
      <div aria-hidden="true" className="tex pointer-events-none absolute inset-0 bg-[#808080] mix-blend-soft-light" style={{ maskImage: 'linear-gradient(to bottom, transparent, #000 35%, #000 65%, transparent)' }} />
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 relative pt-14 sm:pt-16 pb-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center gap-4 sm:gap-5"
        >
          <p className="font-display text-2xl sm:text-3xl md:text-[2.25rem] leading-[1.08] text-[#EAE6DD]">
            All six shirts share one loose fit.
          </p>

          <a
            href={TARGET_SECTION_SELECTOR}
            onClick={handleClick}
            className="group relative inline-flex items-center gap-2 pb-1.5 text-xs sm:text-[13px] tracking-[0.24em] uppercase font-medium text-[#EAE6DD] hover:text-[#EAE6DD] transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAE6DD]"
          >
            <span>SEE THE PAIR</span>
            <span
              aria-hidden="true"
              className="inline-block text-sm leading-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 bottom-0 h-px bg-[#EAE6DD]/40"
            />
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 bottom-0 h-px bg-[#EAE6DD] origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== Hero =====
// ============================================================================
const HERO_IMAGE = '/images/editorial/hero.jpg';

interface HeroProps {
  onNavigate: (route: AppRoute) => void;
}

function Hero({ onNavigate }: HeroProps) {
  return (
    <section aria-label="BAZA VERO campaign" className="relative w-full bg-[#0A0807] text-[#EAE6DD] overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-[#0C0A08] to-transparent" />
      <img
        src={HERO_IMAGE}
        alt="A camel BAZA VERO shirt hangs against a dark plaster wall."
        width={2400}
        height={1340}
        decoding="async"
        className="block w-full h-[100svh] min-h-[560px] object-cover object-[22%_top] md:h-auto md:min-h-0"
      />
      <div className="absolute inset-0 flex flex-col justify-end md:justify-center items-end text-right px-6 sm:px-10 lg:px-14 pb-10 md:pb-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent md:bg-none">
        <div className="w-full md:w-[50%] flex flex-col items-end">
          <h1 className="font-display text-5xl md:text-[3.8vw] 2xl:text-6xl leading-[1] text-[#EAE6DD]">
            THESE CLOTHES ARE
            <br />
            MADE FOR WORK.
          </h1>
          <p className="mt-4 lg:mt-6 text-sm lg:text-[17px] leading-relaxed max-w-md text-[#EAE6DD]/90">
            We make formal shirts and pleated trousers for men who show up and work hard.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'collections', filter: 'all' })}
            className="mt-6 lg:mt-9 px-7 py-3.5 rounded-[18px] bg-[#EAE6DD] text-[#173D32] text-xs tracking-[0.24em] uppercase font-medium hover:bg-white transition-colors cursor-pointer"
          >
            SHOP THE PAIR ↗
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== ProductCard =====
// ============================================================================
interface ProductCardProps {
  product: Product;
  onSelect: (slug: string) => void;
}

function ProductCard({ product, onSelect }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);

  const hasRealImages = product.realProductImages.length > 0;

  return (
    <article
      className="group flex flex-col rounded-[18px] overflow-hidden bg-[#EAE6DD] border border-[#D7D4CB] transition-transform duration-300 hover:-translate-y-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => onSelect(product.slug)}
        aria-label={`View ${product.name}`}
        className="relative aspect-[3/4] w-full rounded-t-[18px] overflow-hidden bg-[#F4F2EE] text-left focus-visible:outline-2 focus-visible:outline-[#173D32]"
      >
        {hasRealImages ? (
          <>
            <img
              src={product.realProductImages[0]}
              alt={`${product.name} — ${product.subtitle}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              className={`w-full h-full object-contain p-5 drop-shadow-[0_12px_18px_rgba(10,27,22,0.14)] transition-opacity duration-500 ${
                hovered && product.realProductImages[1] ? 'opacity-0' : 'opacity-100'
              }`}
            />
            {product.realProductImages[1] && (
              <img
                src={product.realProductImages[1]}
                alt={`${product.name} back view`}
                referrerPolicy="no-referrer"
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-contain p-5 drop-shadow-[0_12px_18px_rgba(10,27,22,0.14)] transition-opacity duration-500 ${
                  hovered ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </>
        ) : (
          <div className="relative w-full h-full">
            <div
              className={`w-full h-full transition-opacity duration-300 ${
                hovered ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <GarmentPlate product={product} view="front" />
            </div>
            <div
              className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <GarmentPlate product={product} view="back" />
            </div>
          </div>
        )}
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-2xl text-[#173D32]">
              {product.name}
            </h3>
            <span
              className="w-3.5 h-3.5 shrink-0 border border-[#173D32]/25"
              style={{ backgroundColor: product.colourHex }}
              title={product.colourName}
            />
          </div>

          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#567065]">
            {product.subtitle}
          </p>

          <p className="mt-3 text-xs text-[#252729] tabular-nums">
            {formatProductPrice(product.priceInr, product.pricePlaceholderLabel)}
          </p>
        </div>

        <div className="pt-3 border-t border-[#D7D4CB] flex items-center justify-between gap-3">
          <span className="text-xs text-[#567065] truncate">{product.subtitle}</span>
          <button
            type="button"
            onClick={() => onSelect(product.slug)}
            className="text-xs tracking-[0.18em] uppercase font-medium text-[#173D32] hover:text-[#A5634B] transition-colors whitespace-nowrap shrink-0"
          >
            View Product →
          </button>
        </div>
      </div>
    </article>
  );
}

// ============================================================================
// ===== FeaturedCollection =====
// ============================================================================
interface FeaturedCollectionProps {
  onNavigate: (route: AppRoute) => void;
}

function FeaturedCollection({ onNavigate }: FeaturedCollectionProps) {
  return (
    <section
      id="collection"
      className="tex w-full bg-[#EAE6DD] text-[#173D32] py-20 md:py-28 border-b border-[#D7D4CB]"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
          <div>
            <h2 className="type-h2 font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.96] text-[#173D32]">
              Choose from six shirt colours.
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
            <p className="text-sm text-[#567065] max-w-sm leading-relaxed">
              Every shirt has the same relaxed formal cut. Pick your colour and pair it with our high-rise trousers.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shirts' })}
              className="text-xs tracking-[0.2em] uppercase font-medium text-[#173D32] border-b border-[#173D32] pb-1 w-fit whitespace-nowrap shrink-0 hover:text-[#A5634B] hover:border-[#A5634B] transition-colors"
            >
              View All Shirts
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {SHIRT_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(slug) => onNavigate({ page: 'product', slug })}
            />
          ))}
        </div>

        {/* Tailored Trousers Row (includes WOOD) */}
        <div className="mt-16 md:mt-20 pt-14 border-t border-[#D7D4CB]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h3 className="type-h2 font-display text-3xl sm:text-4xl leading-none text-[#173D32]">
                Choose your trousers.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'trousers' })}
              className="text-xs tracking-[0.2em] uppercase font-medium text-[#173D32] border-b border-[#173D32] pb-1 w-fit whitespace-nowrap shrink-0 hover:text-[#A5634B] hover:border-[#A5634B] transition-colors"
            >
              View All Trousers
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {TROUSER_PRODUCTS.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(slug) => onNavigate({ page: 'product', slug })}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== PairSection =====
// ============================================================================
interface PairSectionProps {
  onNavigate: (route: AppRoute) => void;
}

function PairSection({ onNavigate }: PairSectionProps) {
  const { addPair, addItem } = useCart();
  const [selectedShirtIndex, setSelectedShirtIndex] = useState(0);
  const [selectedTrouserIndex, setSelectedTrouserIndex] = useState(0);
  const [shirtSize, setShirtSize] = useState('M');
  const [trouserSize, setTrouserSize] = useState('32');

  const selectedShirt = SHIRT_PRODUCTS[selectedShirtIndex] ?? SHIRT_PRODUCTS[0];
  const selectedTrouser = TROUSER_PRODUCTS[selectedTrouserIndex] ?? TROUSER_PRODUCTS[0];

  return (
    <section
      id="the-pair"
      className="w-full bg-[#252729] text-[#EAE6DD] py-20 md:py-28 border-b border-[#D7D4CB]"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
          {/* Left: Coordinated Garment System Preview */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product', slug: selectedShirt.slug })}
              aria-label={`Inspect ${selectedShirt.name}`}
              className="aspect-[3/4] rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] flex items-center justify-center overflow-hidden cursor-pointer group"
            >
              {selectedShirt.realProductImages[0] ? (
                <img
                  src={selectedShirt.realProductImages[0]}
                  alt={selectedShirt.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-contain p-6 drop-shadow-[0_14px_20px_rgba(10,27,22,0.16)] transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <GarmentPlate product={selectedShirt} view="front" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product', slug: selectedTrouser.slug })}
              aria-label={`Inspect ${selectedTrouser.name}`}
              className="aspect-[3/4] rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] flex items-center justify-center overflow-hidden cursor-pointer group"
            >
              {selectedTrouser.realProductImages[0] ? (
                <img
                  src={selectedTrouser.realProductImages[0]}
                  alt={selectedTrouser.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-contain p-6 drop-shadow-[0_14px_20px_rgba(10,27,22,0.16)] transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <GarmentPlate product={selectedTrouser} view="front" />
              )}
            </button>
          </div>

          {/* Right: Pair Architecture & Controls */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl xl:text-[2.75rem] leading-[1] text-[#EAE6DD]">
              OUR SHIRTS AND
              <br />
              TROUSERS ARE MADE
              <br />
              TO BE WORN TOGETHER.
            </h2>

            <p className="mt-6 text-sm sm:text-base text-[#EAE6DD]/85 leading-relaxed">
              Choose a shirt colour, a trouser and your sizes. We made them to be worn together.
            </p>

            {/* Shirt Colourway Switcher */}
            <div className="mt-8">
              <div className="flex items-center justify-between text-xs tracking-[0.18em] uppercase text-[#ABB3AA] mb-3">
                <span>Shirt Colourway</span>
                <span className="text-[#EAE6DD]">{selectedShirt.name}</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {SHIRT_PRODUCTS.map((shirt, idx) => {
                  const active = idx === selectedShirtIndex;
                  return (
                    <button
                      key={shirt.id}
                      type="button"
                      onClick={() => setSelectedShirtIndex(idx)}
                      aria-label={`Select ${shirt.name}`}
                      aria-pressed={active}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-[18px] border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#EAE6DD] bg-[#EAE6DD] text-[#252729]'
                          : 'border-[#EAE6DD]/30 text-[#EAE6DD] hover:border-[#EAE6DD]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 border ${
                          active ? 'border-[#EAE6DD]/30' : 'border-[#173D32]/20'
                        }`}
                        style={{ backgroundColor: shirt.colourHex }}
                      />
                      <span className="text-[10px] tracking-[0.12em] uppercase truncate w-full text-center">
                        {shirt.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trouser Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs tracking-[0.18em] uppercase text-[#ABB3AA] mb-2.5">
                <span>Trouser</span>
                <span className="text-[#EAE6DD]">{selectedTrouser.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {TROUSER_PRODUCTS.map((trouser, idx) => {
                  const active = idx === selectedTrouserIndex;
                  return (
                    <button
                      key={trouser.id}
                      type="button"
                      onClick={() => setSelectedTrouserIndex(idx)}
                      aria-label={`Select ${trouser.name}`}
                      aria-pressed={active}
                      className={`flex items-center gap-2 p-2.5 rounded-[18px] border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#EAE6DD] bg-[#EAE6DD] text-[#252729]'
                          : 'border-[#EAE6DD]/30 text-[#EAE6DD] hover:border-[#EAE6DD]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 shrink-0 border ${
                          active ? 'border-[#EAE6DD]/30' : 'border-[#173D32]/20'
                        }`}
                        style={{ backgroundColor: trouser.colourHex }}
                      />
                      <span className="text-[10px] tracking-[0.12em] uppercase truncate">
                        {trouser.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom arm of the L: sizes and actions run under the panels */}
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#EAE6DD]/20">
            {/* Dual Size Selection */}
            <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#ABB3AA] mb-2.5">
                  Shirt Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedShirt.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setShirtSize(s.label)}
                      className={`min-w-[42px] h-10 px-3 rounded-[18px] text-xs tracking-[0.14em] border transition-colors cursor-pointer ${
                        shirtSize === s.label
                          ? 'bg-[#EAE6DD] text-[#252729] border-[#EAE6DD] font-medium'
                          : 'border-[#EAE6DD]/35 text-[#EAE6DD] hover:border-[#EAE6DD]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#ABB3AA] mb-2.5">
                  Trouser Waist
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedTrouser.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setTrouserSize(s.label)}
                      className={`min-w-[42px] h-10 px-3 rounded-[18px] text-xs tracking-[0.14em] border transition-colors tabular-nums cursor-pointer ${
                        trouserSize === s.label
                          ? 'bg-[#EAE6DD] text-[#252729] border-[#EAE6DD] font-medium'
                          : 'border-[#EAE6DD]/35 text-[#EAE6DD] hover:border-[#EAE6DD]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

            {/* Pricing note & CTAs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#ABB3AA]">
                <span>Pair Pricing</span>
                <span className="tabular-nums text-[#EAE6DD]">
                  {selectedShirt.priceInr !== null && selectedTrouser.priceInr !== null
                    ? formatProductPrice(selectedShirt.priceInr + selectedTrouser.priceInr)
                    : 'We will confirm the price soon.'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => addPair(selectedShirt, shirtSize, selectedTrouser, trouserSize, 1)}
                  className="flex-1 px-6 py-4 rounded-[18px] bg-[#EAE6DD] text-[#252729] text-xs tracking-[0.22em] uppercase font-medium hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  SHOP THE PAIR
                </button>
                <button
                  type="button"
                  onClick={() => addItem(selectedShirt, shirtSize, 1)}
                  className="px-5 py-4 rounded-[18px] border border-[#EAE6DD] text-[#EAE6DD] text-xs tracking-[0.2em] uppercase hover:bg-[#EAE6DD] hover:text-[#252729] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Shirt Only
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'product', slug: selectedShirt.slug })}
                className="text-xs tracking-[0.18em] uppercase !text-[#EAE6DD] underline underline-offset-4 decoration-[#EAE6DD]/50 hover:decoration-[#EAE6DD] cursor-pointer"
              >
                Inspect {selectedShirt.name} Details →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== EditorialSection =====
// ============================================================================
interface EditorialSectionProps {
  onNavigate: (route: AppRoute) => void;
}

const COLLAGE_TILES = [
  { src: '/images/collage/3.jpg', area: '1/1/8/5', tall: true, alt: 'A product photograph showing the shirt in The Camel.' },
  { src: '/images/collage/25.jpg', area: '1/5/5/8', tall: false, alt: 'A product photograph showing The Ashes trousers.' },
  { src: '/images/collage/2.jpg', area: '1/8/5/13', tall: false, alt: 'A product photograph showing the shirt in The Camel.' },
  { src: '/images/collage/8.jpg', area: '5/5/11/9', tall: true, alt: 'A product photograph showing the shirt in The Taupe.' },
  { src: '/images/collage/4.jpg', area: '5/9/11/13', tall: true, alt: 'A product photograph showing The Clay trousers.' },
  { src: '/images/collage/13.jpg', area: '21/1/25/4', tall: false, alt: 'A product photograph showing The Charcoal trousers.' },
  { src: '/images/collage/15.jpg', area: '11/9/18/13', tall: true, alt: 'A product photograph showing The Pine shirt.' },
  { src: '/images/collage/5.jpg', area: '11/6/15/9', tall: false, alt: 'A product photograph showing The Clay trousers.' },
  { src: '/images/collage/17.jpg', area: '11/1/15/6', tall: false, alt: 'A product photograph showing The Pine shirt.' },
  { src: '/images/collage/21.jpg', area: '15/5/21/9', tall: true, alt: 'A product photograph showing The Dusk shirt.' },
  { src: '/images/collage/16.jpg', area: '15/1/21/5', tall: true, alt: 'A product photograph showing The Pine shirt.' },
  { src: '/images/collage/29.jpg', area: '18/9/21/13', tall: false, alt: 'A product photograph showing The Wood trousers.' },
  { src: '/images/collage/6.jpg', area: '8/1/11/5', tall: false, alt: 'A product photograph showing The Clay trousers.' },
  { src: '/images/collage/7.jpg', area: '21/4/28/8', tall: true, alt: 'A product photograph showing the shirt in The Taupe.' },
  { src: '/images/collage/12.jpg', area: '21/8/24/13', tall: false, alt: 'A product photograph showing the pocket on The Rosewood shirt.' },
  { src: '/images/collage/26.jpg', area: '25/1/31/4', tall: true, alt: 'A product photograph showing The Ashes trousers.' },
  { src: '/images/collage/24.jpg', area: '28/4/31/8', tall: false, alt: 'A product photograph showing The Ashes trousers.' },
  { src: '/images/collage/1.jpg', area: '24/8/31/13', tall: true, alt: 'A product photograph showing the shirt in The Camel.' },
  { src: '/images/collage/10.jpg', area: '31/10/35/13', tall: false, alt: 'A product photograph showing The Rosewood shirt.' },
  { src: '/images/collage/28.jpg', area: '31/6/38/10', tall: true, alt: 'A product photograph showing The Wood trousers.' },
  { src: '/images/collage/19.jpg', area: '31/1/34/6', tall: false, alt: 'A product photograph showing The Aubergine shirt.' },
  { src: '/images/collage/22.jpg', area: '35/10/41/13', tall: true, alt: 'A product photograph showing The Dusk shirt.' },
  { src: '/images/collage/23.jpg', area: '38/6/41/10', tall: false, alt: 'A product photograph showing The Dusk shirt.' },
  { src: '/images/collage/18.jpg', area: '34/1/41/6', tall: true, alt: 'A product photograph showing The Aubergine shirt.' },
];

function EditorialCampaign() {
  return (
    <section aria-label="BAZA VERO product photography" className="w-full bg-[#EAE6DD] py-6 md:py-10 border-b border-[#D7D4CB]">
      <div className="collage max-w-[1440px] mx-auto px-3 md:px-10 lg:px-14">
        {COLLAGE_TILES.map((tile) => (
          <figure key={tile.src} data-tall={tile.tall} className="overflow-hidden rounded-[18px] bg-[#D7D4CB]" style={{ '--area': tile.area } as React.CSSProperties}>
            <img src={tile.src} alt={tile.alt} loading="lazy" decoding="async" className="w-full h-full object-cover" />
          </figure>
        ))}
      </div>
    </section>
  );
}

const DIAGRAM_OUTFIT_PHOTO = '/images/editorial/outfit-diagram.jpg';

interface DiagramPointConfig {
  id: string;
  side: 'left' | 'right';
  /** Exact normalized coordinate (%) inside the 3000x4000 4R9A7030 photograph */
  anchorX: number;
  anchorY: number;
  /** Fraction (0..1) across empty studio gap for monotonic non-crossing elbow routing */
  laneRatio: number;
  /** True when the anchor sits over dark fabric and benefits from a subtle Bone backing stroke */
  overDarkFabric?: boolean;
}

// Ordered top-to-bottom per side to match garment anatomy and prevent connector crossings
const LEFT_DIAGRAM_ORDER: DiagramPointConfig[] = [
  { id: 'collar', side: 'left', anchorX: 43.2, anchorY: 17.5, laneRatio: 0.18, overDarkFabric: true },
  { id: 'silhouette', side: 'left', anchorX: 38.6, anchorY: 27.8, laneRatio: 0.38, overDarkFabric: true },
  { id: 'buttons', side: 'left', anchorX: 49.7, anchorY: 34.4, laneRatio: 0.64, overDarkFabric: true },
  { id: 'cuffs', side: 'left', anchorX: 31.8, anchorY: 40.8, laneRatio: 0.88, overDarkFabric: false },
];

const RIGHT_DIAGRAM_ORDER: DiagramPointConfig[] = [
  { id: 'waistline', side: 'right', anchorX: 60.4, anchorY: 41.2, laneRatio: 0.28, overDarkFabric: true },
  { id: 'pleats', side: 'right', anchorX: 56.4, anchorY: 46.8, laneRatio: 0.62, overDarkFabric: false },
  { id: 'proportions', side: 'right', anchorX: 59.5, anchorY: 70.0, laneRatio: 0.84, overDarkFabric: false },
];

const ALL_DIAGRAM_POINTS: DiagramPointConfig[] = [
  ...LEFT_DIAGRAM_ORDER,
  ...RIGHT_DIAGRAM_ORDER,
];

interface ConnectorGeometry {
  id: string;
  side: 'left' | 'right';
  path: string;
  anchorX: number;
  anchorY: number;
  chevronPath: string;
  overDarkFabric: boolean;
}

interface ElevationBracket {
  x: number;
  topY: number;
  bottomY: number;
}

function ProductDetailHighlights() {
  const [selectedId, setSelectedId] = useState<string>(DETAIL_HIGHLIGHTS[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId;
  const [zoomId, setZoomId] = useState<string | null>(null);
  const zoomTo = (id: string) => {
    setSelectedId(id);
    setZoomId((current) => (current === id ? null : id));
  };
  const zoomPoint = ALL_DIAGRAM_POINTS.find((p) => p.id === zoomId);
  // Close-up framing per point: [centre x %, centre y %, zoom]
  const CLOSE_UPS: Record<string, [number, number, number]> = {
    collar: [49, 21.5, 6],
    silhouette: [47, 33, 2.8],
    buttons: [49.5, 33, 6],
    cuffs: [34, 40, 6],
    waistline: [52, 42, 5.5],
    pleats: [48, 48, 5],
    proportions: [50, 64, 1.9],
  };
  const [focusX, focusY, zoom] = (zoomPoint && CLOSE_UPS[zoomPoint.id]) || [50, 50, 1];
  const shift = (v: number) => Math.max(-(zoom - 1) * 50, Math.min((zoom - 1) * 50, (50 - v) * zoom));
  const zoomStyle: React.CSSProperties = {
    transform: zoomPoint ? `translate(${shift(focusX)}%, ${shift(focusY)}%) scale(${zoom})` : 'none',
    transition: 'transform 1s cubic-bezier(0.22, 1, 0.36, 1)',
  };

  const stageRef = useRef<HTMLDivElement>(null);
  const imgBoxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [connectors, setConnectors] = useState<ConnectorGeometry[]>([]);
  const [elevationBracket, setElevationBracket] = useState<ElevationBracket | null>(null);

  const highlightById = new Map(DETAIL_HIGHLIGHTS.map((item) => [item.id, item]));
  const leftItems = LEFT_DIAGRAM_ORDER.map((cfg) => ({
    cfg,
    item: highlightById.get(cfg.id)!,
  })).filter((entry) => Boolean(entry.item));
  const rightItems = RIGHT_DIAGRAM_ORDER.map((cfg) => ({
    cfg,
    item: highlightById.get(cfg.id)!,
  })).filter((entry) => Boolean(entry.item));

  useEffect(() => {
    const stageEl = stageRef.current;
    const imgBoxEl = imgBoxRef.current;
    if (!stageEl || !imgBoxEl) return;

    let rafId = 0;

    const recompute = () => {
      const stageRect = stageEl.getBoundingClientRect();
      const imgRect = imgBoxEl.getBoundingClientRect();
      if (stageRect.width < 100 || imgRect.width < 80) return;

      const nextConnectors: ConnectorGeometry[] = [];
      // Approximate visible outer garment edges inside the 3000x4000 frame
      const garmentLeftEdge = imgRect.left - stageRect.left + imgRect.width * 0.30;
      const garmentRightEdge = imgRect.left - stageRect.left + imgRect.width * 0.67;

      for (const cfg of ALL_DIAGRAM_POINTS) {
        const cardEl = cardRefs.current[cfg.id];
        if (!cardEl) continue;

        const cardRect = cardEl.getBoundingClientRect();
        const targetX = imgRect.left - stageRect.left + (cfg.anchorX / 100) * imgRect.width;
        const targetY = imgRect.top - stageRect.top + (cfg.anchorY / 100) * imgRect.height;

        if (cfg.side === 'left') {
          const startX = cardRect.right - stageRect.left;
          const startY = cardRect.top - stageRect.top + cardRect.height * 0.5;
          const availableGap = Math.max(24, garmentLeftEdge - startX);
          const rawElbowX = startX + availableGap * cfg.laneRatio;
          const elbowX = Math.min(targetX - 18, Math.max(startX + 12, rawElbowX));
          const isNearlyFlat = Math.abs(startY - targetY) < 6;

          const path = isNearlyFlat
            ? `M ${startX.toFixed(1)} ${targetY.toFixed(1)} L ${(targetX - 5).toFixed(1)} ${targetY.toFixed(1)}`
            : `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${targetY.toFixed(1)} L ${(targetX - 5).toFixed(1)} ${targetY.toFixed(1)}`;

          // Subtle fine open chevron pointing rightward into the anchor dot
          const tipX = targetX - 5.5;
          const chevronPath = `M ${(tipX - 4.5).toFixed(1)} ${(targetY - 3).toFixed(1)} L ${tipX.toFixed(1)} ${targetY.toFixed(1)} L ${(tipX - 4.5).toFixed(1)} ${(targetY + 3).toFixed(1)}`;

          nextConnectors.push({
            id: cfg.id,
            side: 'left',
            path,
            anchorX: targetX,
            anchorY: targetY,
            chevronPath,
            overDarkFabric: Boolean(cfg.overDarkFabric),
          });
        } else {
          const startX = cardRect.left - stageRect.left;
          const startY = cardRect.top - stageRect.top + cardRect.height * 0.5;
          const availableGap = Math.max(24, startX - garmentRightEdge);
          const rawElbowX = startX - availableGap * cfg.laneRatio;
          const elbowX = Math.max(targetX + 18, Math.min(startX - 12, rawElbowX));
          const isNearlyFlat = Math.abs(startY - targetY) < 6;

          const path = isNearlyFlat
            ? `M ${startX.toFixed(1)} ${targetY.toFixed(1)} L ${(targetX + 5).toFixed(1)} ${targetY.toFixed(1)}`
            : `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${targetY.toFixed(1)} L ${(targetX + 5).toFixed(1)} ${targetY.toFixed(1)}`;

          // Subtle fine open chevron pointing leftward into the anchor dot
          const tipX = targetX + 5.5;
          const chevronPath = `M ${(tipX + 4.5).toFixed(1)} ${(targetY - 3).toFixed(1)} L ${tipX.toFixed(1)} ${targetY.toFixed(1)} L ${(tipX + 4.5).toFixed(1)} ${(targetY + 3).toFixed(1)}`;

          nextConnectors.push({
            id: cfg.id,
            side: 'right',
            path,
            anchorX: targetX,
            anchorY: targetY,
            chevronPath,
            overDarkFabric: Boolean(cfg.overDarkFabric),
          });
        }
      }

      setSvgSize({ width: stageRect.width, height: stageRect.height });
      setConnectors(nextConnectors);
      setElevationBracket({
        x: imgRect.left - stageRect.left + imgRect.width * 0.72,
        topY: imgRect.top - stageRect.top + imgRect.height * 0.165,
        bottomY: imgRect.top - stageRect.top + imgRect.height * 0.905,
      });
    };

    const scheduleRecompute = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(recompute);
    };

    scheduleRecompute();

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRecompute) : null;
    if (observer) {
      observer.observe(stageEl);
      observer.observe(imgBoxEl);
      for (const el of Object.values(cardRefs.current)) {
        if (el) observer.observe(el);
      }
    }

    window.addEventListener('resize', scheduleRecompute);
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRecompute).catch(() => {});
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleRecompute);
    };
  }, []);

  const renderCalloutButton = (
    cfg: DiagramPointConfig,
    item: (typeof DETAIL_HIGHLIGHTS)[number],
    align: 'left' | 'right'
  ) => {
    const isActive = item.id === activeId;
    const isLeftSide = align === 'right'; // Left column aligns text rightward toward the garment

    return (
      <button
        key={item.id}
        ref={(el) => {
          cardRefs.current[item.id] = el;
        }}
        type="button"
        onClick={() => zoomTo(item.id)}
        onMouseEnter={() => setHoveredId(item.id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(item.id)}
        onBlur={() => setHoveredId(null)}
        aria-pressed={selectedId === item.id}
        className={`group relative w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] px-3.5 py-3 lg:px-4 lg:py-3.5 border rounded-[18px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5634B] ${
          isLeftSide ? 'text-right' : 'text-left'
        } ${
          isActive
            ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
            : 'bg-transparent text-[#173D32]/75 border-[#173D32]/20 hover:bg-[#173D32]/5 hover:text-[#173D32]'
        }`}
      >
        <div
          className={`flex items-baseline gap-2 ${
            isLeftSide ? 'justify-end flex-row-reverse' : 'justify-start'
          }`}
        >
          <span
            className={`text-[10px] tracking-[0.22em] font-medium tabular-nums transition-colors duration-300 ${
              isActive ? 'text-[#D7D4CB]' : 'text-[#567065]'
            }`}
          >
            {item.index}
          </span>
          <span className="font-display text-lg lg:text-[21px] leading-none">
            {item.title}
          </span>
        </div>

        <p
          className={`mt-1.5 text-[11px] lg:text-[12.5px] leading-[1.5] transition-colors duration-300 ${
            isActive ? 'text-[#EAE6DD]/92' : 'text-[#252729]/68'
          }`}
        >
          {item.summary}
        </p>

        <p
          className={`mt-1 text-[10px] leading-[1.4] transition-colors duration-300 ${
            isActive ? 'text-[#809288]' : 'text-[#567065]/75'
          }`}
        >
          {item.specNote}
        </p>
      </button>
    );
  };

  return (
    <section
      id="product-detail-highlights"
      aria-label="Product Detail Highlights — Garment Architecture"
      className="tex relative w-full bg-[#EAE6DD] text-[#173D32] py-20 md:py-24 lg:py-28 border-b border-[#D7D4CB] overflow-x-clip"
    >
      {/* Subtle seamless studio wash behind the central outfit photograph */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(46% 62% at 50% 56%, #E9EAE3 0%, #EAE6DD 72%)',
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Preserved Editorial Section Heading */}
        <div className="text-center mb-10 md:mb-14">
          <h2 className="type-h2 font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.96] text-[#173D32]">
            PRODUCT DETAIL HIGHLIGHTS
          </h2>
          <div className="w-12 h-px bg-[#A5634B]/55 mx-auto mt-5" aria-hidden="true" />
        </div>

        {/* DESKTOP & TABLET: Unified 3-Column Technical Annotation Diagram */}
        <div
          ref={stageRef}
          className="hidden md:grid relative grid-cols-[minmax(175px,1fr)_minmax(300px,380px)_minmax(175px,1fr)] lg:grid-cols-[minmax(220px,1fr)_minmax(440px,540px)_minmax(220px,1fr)] xl:grid-cols-[minmax(260px,1fr)_minmax(500px,600px)_minmax(260px,1fr)] items-stretch gap-6 lg:gap-12 xl:gap-16"
        >
          {/* Left Side — Four Callouts (02 Collar, 01 Silhouette, 04 Buttons, 03 Cuffs) */}
          <div className="relative z-20 flex flex-col justify-between py-6 lg:py-10 gap-5 lg:gap-6">
            {leftItems.map(({ cfg, item }) => renderCalloutButton(cfg, item, 'right'))}
          </div>

          {/* Center Hero — Full-Length Original Outfit Photograph (4R9A7030) */}
          <div className="relative z-10 flex items-center justify-center">
            <div
              ref={imgBoxRef}
              onClick={(e) => e.target === e.currentTarget && setZoomId(null)}
              className="relative w-full aspect-[3/4] select-none rounded-[18px] overflow-hidden"
            >
              <img
                src={DIAGRAM_OUTFIT_PHOTO}
                style={zoomStyle}
                alt="BAZA VERO full-length outfit showing brown button-up shirt with spread collar and rolled cuffs, black belt, and beige high-rise pleated trousers with black leather boots"
                width={3000}
                height={4000}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain object-center pointer-events-none"
              />

              {/* Delicate Bone edge feathers melt the studio backdrop directly into the page */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
              />

              {/* Interactive Hit Targets at exact garment landmarks */}
              {ALL_DIAGRAM_POINTS.map((cfg) => {
                const item = highlightById.get(cfg.id);
                if (!item) return null;
                const isActive = cfg.id === activeId;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => zoomTo(cfg.id)}
                    onMouseEnter={() => setHoveredId(cfg.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    aria-label={`${item.index} ${item.title}`}
                    style={{ left: `${cfg.anchorX}%`, top: `${cfg.anchorY}%` }}
                    className={`${zoomId ? "opacity-0 pointer-events-none " : ""}absolute z-30 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5634B] transition-transform duration-300 ${
                      isActive ? 'scale-110' : 'hover:scale-110'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Right Side — Three Callouts (06 Waistline, 05 Pleats, 07 Overall Outfit Proportions) */}
          <div className="relative z-20 flex flex-col justify-center py-12 lg:py-20 gap-8 lg:gap-12">
            {rightItems.map(({ cfg, item }) => renderCalloutButton(cfg, item, 'left'))}
          </div>

          {/* Dynamic Technical SVG Connector Layer (tracks exact garment coordinates on resize) */}
          {svgSize.width > 0 && svgSize.height > 0 && (
            <svg
              aria-hidden="true"
              width={svgSize.width}
              height={svgSize.height}
              viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
              className="pointer-events-none absolute inset-0 z-10 overflow-visible"
              style={{ opacity: zoomId ? 0 : 1, transition: "opacity .4s ease" }}
            >
              {/* Full-outfit vertical elevation rule revealed subtly when 07 is highlighted */}
              {elevationBracket && (
                <g
                  className="transition-opacity duration-300"
                  opacity={activeId === 'proportions' ? 0.72 : 0}
                >
                  <line
                    x1={elevationBracket.x}
                    y1={elevationBracket.topY}
                    x2={elevationBracket.x}
                    y2={elevationBracket.bottomY}
                    stroke="#173D32"
                    strokeWidth="0.9"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={elevationBracket.x - 5}
                    y1={elevationBracket.topY}
                    x2={elevationBracket.x + 5}
                    y2={elevationBracket.topY}
                    stroke="#173D32"
                    strokeWidth="0.9"
                  />
                  <line
                    x1={elevationBracket.x - 5}
                    y1={elevationBracket.bottomY}
                    x2={elevationBracket.x + 5}
                    y2={elevationBracket.bottomY}
                    stroke="#173D32"
                    strokeWidth="0.9"
                  />
                </g>
              )}

              {/* Subtle inactive connectors first, active connector last so it renders cleanly on top */}
              {[...connectors]
                .sort((a, b) => Number(a.id === activeId) - Number(b.id === activeId))
                .map((conn) => {
                  const isActive = conn.id === activeId;
                  return (
                    <g key={conn.id}>
                      {/* Fine Bone halo strictly for legibility where lines/dots cross dark fabric */}
                      {(isActive || conn.overDarkFabric) && (
                        <path
                          d={conn.path}
                          fill="none"
                          stroke="#EAE6DD"
                          strokeWidth={isActive ? 2.6 : 1.9}
                          strokeLinejoin="miter"
                          opacity={isActive ? 0.65 : 0.35}
                        />
                      )}

                      <path
                        d={conn.path}
                        fill="none"
                        stroke="#173D32"
                        strokeWidth={isActive ? 1.25 : 0.85}
                        strokeLinejoin="miter"
                        opacity={isActive ? 1 : 0.32}
                        className="transition-all duration-300"
                      />

                      {/* Fine open chevron endpoint */}
                      <path
                        d={conn.chevronPath}
                        fill="none"
                        stroke="#173D32"
                        strokeWidth={isActive ? 1.15 : 0.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={isActive ? 1 : 0.38}
                        className="transition-all duration-300"
                      />

                      {/* Subtle outer concentric ring on anchor */}
                      <circle
                        cx={conn.anchorX}
                        cy={conn.anchorY}
                        r={isActive ? 8.5 : 5.5}
                        fill="none"
                        stroke={isActive ? '#EAE6DD' : '#173D32'}
                        strokeWidth={isActive ? 1.6 : 0.75}
                        opacity={isActive ? 0.85 : 0.25}
                        className="transition-all duration-300"
                      />
                      {isActive && (
                        <circle
                          cx={conn.anchorX}
                          cy={conn.anchorY}
                          r={8.5}
                          fill="none"
                          stroke="#173D32"
                          strokeWidth={1}
                        />
                      )}

                      {/* Crisp small circular anchor dot */}
                      <circle
                        cx={conn.anchorX}
                        cy={conn.anchorY}
                        r={isActive ? 3.5 : 2.75}
                        fill="#173D32"
                        stroke="#EAE6DD"
                        strokeWidth={1.15}
                        className="transition-all duration-300"
                      />
                    </g>
                  );
                })}
            </svg>
          )}
        </div>

        {/* MOBILE: Vertically Stacked Outfit with Tappable Anchor Dots + Readable Callouts */}
        <div className="md:hidden space-y-8">
          <div className="relative mx-auto w-full max-w-[380px] aspect-[3/4] rounded-[18px] overflow-hidden">
            <img
              src={DIAGRAM_OUTFIT_PHOTO}
                style={zoomStyle}
              alt="BAZA VERO full-length outfit showing brown button-up shirt with spread collar and rolled cuffs, black belt, and beige high-rise pleated trousers with black leather boots"
              width={3000}
              height={4000}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain object-center select-none pointer-events-none"
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#EAE6DD] to-transparent transition-opacity duration-500 ${zoomId ? "opacity-0" : ""}`}
            />

            {ALL_DIAGRAM_POINTS.map((cfg) => {
              const item = highlightById.get(cfg.id);
              if (!item) return null;
              const isActive = item.id === selectedId;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => zoomTo(item.id)}
                  aria-label={`Highlight ${item.index} ${item.title}`}
                  style={{ left: `${cfg.anchorX}%`, top: `${cfg.anchorY}%` }}
                  className={`${zoomId ? "opacity-0 pointer-events-none " : ""}absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium tabular-nums border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#173D32] text-[#EAE6DD] border-[#EAE6DD] scale-115 shadow-sm'
                      : 'bg-[#EAE6DD]/92 text-[#173D32] border-[#173D32]/80'
                  }`}
                >
                  {item.index}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            {[...leftItems, ...rightItems].map(({ item }) => {
              const isActive = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => zoomTo(item.id)}
                  aria-pressed={isActive}
                  className={`w-full text-left px-4 py-4 rounded-[18px] transition-colors duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#173D32] text-[#EAE6DD]'
                      : 'bg-transparent text-[#173D32]'
                  }`}
                >
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`text-[11px] tracking-[0.2em] font-medium tabular-nums ${
                        isActive ? 'text-[#D7D4CB]' : 'text-[#567065]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="font-display text-xl leading-none">
                      {item.title}
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isActive ? 'text-[#EAE6DD]/92' : 'text-[#252729]/80'
                    }`}
                  >
                    {item.summary}
                  </p>
                  <p
                    className={`mt-1 text-[11px] ${
                      isActive ? 'text-[#809288]' : 'text-[#567065]'
                    }`}
                  >
                    {item.specNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function BrandStory({ onNavigate }: EditorialSectionProps) {
  return (
    <section className="tex w-full bg-[#0A1B16] text-[#EAE6DD] py-24 md:py-32">
      <div className="max-w-[960px] mx-auto px-6 sm:px-10 text-center">
        <div className="flex justify-center mb-8">
          <span className="relative inline-block overflow-hidden select-none h-24 sm:h-28 aspect-[1563/2625]">
            <img
              src="/images/brand/bird-mark-dark.png"
              alt="BAZA VERO Eagle Emblem"
              width={4096}
              height={4096}
              draggable={false}
              loading="lazy"
              decoding="async"
              className="absolute max-w-none w-[262.06%] h-[156.04%] -left-[74.79%] -top-[28.80%] pointer-events-none"
            />
          </span>
        </div>
        <h2 className="type-h2 font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[#EAE6DD]">
          You are ready once you put it on.
        </h2>
        <p className="mt-8 text-base sm:text-lg text-[#D7D4CB] leading-relaxed max-w-2xl mx-auto">
          Baza Vero is named after the Pacific baza, a calm and alert bird.
        </p>
        <p className="mt-4 text-base sm:text-lg text-[#EAE6DD] leading-relaxed max-w-2xl mx-auto">
          We make formal shirts and trousers that put a working man in work mode.
        </p>
        <div className="mt-10">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'about' })}
            className="px-7 py-3.5 rounded-[18px] border border-[#EAE6DD]/60 text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#173D32] hover:border-[#EAE6DD] transition-colors"
          >
            DISCOVER BAZA VERO
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== FaqSection =====
// ============================================================================
interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: string;
  hasPlaceholder?: boolean;
}

interface FaqGroup {
  label: string;
  items: FaqItem[];
}

const FAQ_GROUPS: FaqGroup[] = [
  {
    label: 'ORDERS',
    items: [
      {
        id: 'place-order',
        number: '01',
        question: 'How can I place an order?',
        answer:
          'Choose your shirt, or a shirt and trouser pair, add it to your bag and send the request. We will confirm price and launch date with you.',
        hasPlaceholder: true,
      },
      {
        id: 'modify-cancel',
        number: '02',
        question: 'Can I modify or cancel my order after placing it?',
        answer:
          'We are still confirming the rules for changes and cancellations. Write to concierge@bazavero.in with your request reference.',
        hasPlaceholder: true,
      },
    ],
  },
  {
    label: 'SHIPPING',
    items: [
      {
        id: 'delivery-locations',
        number: '03',
        question: 'Where does BAZA VERO deliver?',
        answer:
          'We plan to deliver across India. The list of serviceable PIN codes will be published before launch.',
        hasPlaceholder: true,
      },
      {
        id: 'delivery-time',
        number: '04',
        question: 'How long will my order take to arrive?',
        answer:
          'Delivery times will be published before launch.',
        hasPlaceholder: true,
      },
    ],
  },
  {
    label: 'RETURNS & EXCHANGES',
    items: [
      {
        id: 'return-exchange',
        number: '05',
        question: 'Can I return or exchange an item?',
        answer:
          'Keep garments unworn with tags attached. The exchange window will be confirmed before launch.',
        hasPlaceholder: true,
      },
      {
        id: 'damaged-incorrect',
        number: '06',
        question: 'What should I do if I receive a damaged or incorrect product?',
        answer:
          'Write to concierge@bazavero.in with your order details.',
        hasPlaceholder: true,
      },
    ],
  },
  {
    label: 'PRODUCTS & SIZING',
    items: [
      {
        id: 'sizing',
        number: '07',
        question: 'How do I find my correct size?',
        answer:
          'Shirts come in M, L, XL and XXL with a loose fit. Trousers come in sizes 30, 32, 34, 36 and 38. The size guide on each product page lists the measurements in inches.',
      },
      {
        id: 'garment-care',
        number: '08',
        question: 'How should I care for my garments?',
        answer:
          'Care instructions will be on the garment tag and on this site before launch.',
        hasPlaceholder: true,
      },
    ],
  },
  {
    label: 'PAYMENTS',
    items: [
      {
        id: 'payments',
        number: '09',
        question: 'What payment methods do you accept?',
        answer:
          'Payment options will be confirmed before launch.',
        hasPlaceholder: true,
      },
    ],
  },
  {
    label: 'SUPPORT',
    items: [
      {
        id: 'contact',
        number: '10',
        question: 'How can I contact BAZA VERO?',
        answer:
          'Write to concierge@bazavero.in or use the Contact page.',
        hasPlaceholder: true,
      },
    ],
  },
];

function PlusMinusIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex items-center justify-center w-5 h-5 shrink-0"
    >
      <span
        className={`absolute w-3.5 h-px bg-current transition-colors duration-300 ${
          isOpen ? 'bg-[#A5634B]' : ''
        }`}
      />
      <span
        className={`absolute w-px h-3.5 bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'scale-y-0 rotate-90 opacity-0' : 'scale-y-100 rotate-0 opacity-100'
        }`}
      />
    </span>
  );
}

function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby={`${baseId}-faq-heading`}
      className="tex w-full bg-[#EAE6DD] text-[#173D32] py-10 md:py-14 border-b border-[#D7D4CB]"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Editorial Introduction Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2
            id={`${baseId}-faq-heading`}
            className="type-h2 font-display text-4xl md:text-5xl leading-[1] text-[#173D32]"
          >
            WE ANSWER YOUR
            <br />
            QUESTIONS HERE.
          </h2>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <p className="text-base sm:text-lg text-[#567065] leading-relaxed max-w-md">
              Find out about sizing, orders, delivery and returns.
            </p>

            <button
              type="button"
              onClick={() => {
                if (listRef.current) {
                  scrollToElement(listRef.current, 24);
                }
              }}
              className="group inline-flex items-center gap-3 w-fit text-lg font-display uppercase text-[#173D32]/80 hover:text-[#A5634B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A5634B]"
            >
              <span>SCROLL TO EXPLORE</span>
              <span
                aria-hidden="true"
                className="inline-block w-px h-5 bg-current origin-top transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1"
              />
            </button>
          </div>
        </motion.div>

        {/* Asymmetrical Two-Column Accordion Layout */}
        <div
          ref={listRef}
          className="mt-6 pt-6 border-t border-[#173D32]/20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
        >
          {/* Left Column: Minimal Editorial Lead */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-3 lg:sticky lg:top-32 space-y-3"
          >
            <p className="text-lg sm:text-xl text-[#173D32] leading-relaxed max-w-xs">
              Still unsure? Write to us.
            </p>
            <p className="text-xs tracking-[0.2em] uppercase text-[#567065]">
              INDIA · ESTD 2026
            </p>
          </motion.div>

          {/* Right Column: Vertically Stacked Editorial Accordion */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 items-start"
          >
            {FAQ_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="font-display text-xl uppercase text-[#567065] mb-3">
                  {group.label}
                </p>

                <div className="border-t border-[#173D32]/20">
                  {group.items.map((item) => {
                    const isOpen = openId === item.id;
                    const triggerId = `${baseId}-trigger-${item.id}`;
                    const panelId = `${baseId}-panel-${item.id}`;

                    return (
                      <div key={item.id} className="border-b border-[#173D32]/20">
                        <button
                          id={triggerId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggle(item.id)}
                          className="group w-full py-2.5 min-h-[44px] flex items-center justify-between gap-6 text-left cursor-pointer transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#A5634B]"
                        >
                          <span className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                            <span className="text-lg font-display text-[#809288] tabular-nums shrink-0">
                              {item.number}
                            </span>
                            <span
                              className={`text-lg leading-snug transition-colors duration-300 ${
                                isOpen
                                  ? 'text-[#173D32]'
                                  : 'text-[#173D32] group-hover:text-[#567065]'
                              }`}
                            >
                              {item.question}
                            </span>
                          </span>

                          <span
                            className={`transition-colors duration-300 ${
                              isOpen
                                ? 'text-[#173D32]'
                                : 'text-[#173D32] group-hover:text-[#567065]'
                            }`}
                          >
                            <PlusMinusIcon isOpen={isOpen} />
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={panelId}
                              role="region"
                              aria-labelledby={triggerId}
                              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="pl-8 sm:pl-10 pr-6 pb-4">
                                <p className="text-sm sm:text-[15px] text-[#567065] leading-relaxed max-w-2xl">
                                  {item.answer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ===== Newsletter =====
// ============================================================================
function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmailAddress(email)) {
      setError('Enter a valid email address to continue.');
      return;
    }
    setError('');
    setSubmittedEmail(email.trim());
    setEmail('');
  };

  return (
    <section className="tex w-full bg-[#EAE6DD] text-[#173D32] py-20 md:py-24 border-b border-[#D7D4CB]">
      <div className="max-w-[780px] mx-auto px-6 sm:px-10 text-center">
        <h2 className="font-display text-4xl sm:text-5xl text-[#173D32]">
          Hear from us when we launch.
        </h2>
        <p className="mt-4 text-sm sm:text-base text-[#567065]">
          We will email you about new colours and release dates.
        </p>

        {submittedEmail ? (
          <div
            role="status"
            className="mt-8 p-5 rounded-[18px] bg-[#F4F2EE] border border-[#173D32]/30 text-sm text-[#173D32]"
          >
            Recorded <span className="font-medium">{submittedEmail}</span> for Baza Vero collection updates.
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your email address"
                className="flex-1 h-12 px-4 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm text-[#173D32] placeholder:text-[#809288] focus:outline-none focus:border-[#173D32]"
              />
              <button
                type="submit"
                className="h-12 px-7 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2.5 text-xs text-[#7C4A38] text-left">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// ===== Footer =====
// ============================================================================
interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

function Footer({ onNavigate }: FooterProps) {
  const [creditOpen, setCreditOpen] = useState(false);

  return (
    <footer className="tex w-full bg-[#173D32] text-[#EAE6DD] pt-16 pb-12 border-t border-[#0F2820]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#567065]/35">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              aria-label="BAZA VERO Home"
            >
              <BazaVeroLogo variant="reverse" size="xl" showEstd={true} />
            </button>
            <p className="text-sm text-[#D7D4CB] leading-relaxed max-w-xs">
              We make men’s formal shirts and high-rise pleated trousers.
            </p>
            <p className="font-display text-sm text-[#CEB2A3]">
              MAN MODE ON
            </p>
          </div>

          {/* Wardrobe Column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base text-[#CEB2A3] mb-4">
              WARDROBE
            </h3>
            <ul className="space-y-3 text-sm text-[#D7D4CB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'collections', filter: 'all' })}
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shirts' })}
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  Shirts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'trousers' })}
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  Trousers
                </button>
              </li>
            </ul>
          </div>

          {/* Brand Column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base text-[#CEB2A3] mb-4">
              BAZA VERO
            </h3>
            <ul className="space-y-3 text-sm text-[#D7D4CB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FEFEFE] transition-colors inline-block"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </div>

          {/* Client Care Column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base text-[#CEB2A3] mb-4">
              CLIENT CARE
            </h3>
            <ul className="space-y-3 text-sm text-[#D7D4CB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'policy', topic: 'shipping' })}
                  className="hover:text-[#FEFEFE] transition-colors text-left"
                >
                  Shipping Information
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'policy', topic: 'returns' })}
                  className="hover:text-[#FEFEFE] transition-colors text-left"
                >
                  Returns and Exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'policy', topic: 'privacy' })}
                  className="hover:text-[#FEFEFE] transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'policy', topic: 'terms' })}
                  className="hover:text-[#FEFEFE] transition-colors text-left"
                >
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-xs text-[#C5C1BA] text-center">
          <p className="md:text-left">© 2026 Baza Vero. All rights reserved.</p>

          <div
            className="group relative inline-grid place-items-center justify-self-center tracking-[0.18em] uppercase"
            onMouseLeave={() => setCreditOpen(false)}
          >
            <button
              type="button"
              aria-expanded={creditOpen}
              onClick={() => setCreditOpen((v) => !v)}
              className={`col-start-1 row-start-1 whitespace-nowrap cursor-pointer transition-all duration-300 hover:text-[#EAE6DD] focus-visible:outline-none ${
                creditOpen
                  ? 'opacity-0 invisible pointer-events-none'
                  : 'opacity-100 visible group-hover:opacity-0 group-hover:invisible group-focus-within:opacity-0 group-focus-within:invisible'
              }`}
            >
              CRAFTED BY NAFX ↗
            </button>

            <span
              className={`col-start-1 row-start-1 inline-flex items-center gap-5 whitespace-nowrap transition-all duration-300 ${
                creditOpen
                  ? 'opacity-100 visible pointer-events-auto'
                  : 'opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto'
              }`}
            >
              <a
                href="https://nafx.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                className="relative hover:text-[#EAE6DD] transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-current after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300"
              >
                Visit Website ↗
              </a>
              <a
                href="https://www.instagram.com/nafx.co/"
                target="_blank"
                rel="noopener noreferrer"
                className="relative hover:text-[#EAE6DD] transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-current after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300"
              >
                Instagram ↗
              </a>
            </span>
          </div>

          <p className="tracking-[0.18em] uppercase md:text-right">INDIA · ESTD 2026</p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// ===== CartDrawer =====
// ============================================================================
interface CartDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    items,
    summary,
    isCartOpen,
    closeCart,
    incrementItem,
    decrementItem,
    removeItem,
    placeOrderInquiry,
  } = useCart();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [formError, setFormError] = useState('');

  const handleClose = () => {
    closeCart();
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedId(null);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !validateEmailAddress(email) || !phone.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      setFormError('Complete all delivery and contact fields with a valid email address.');
      return;
    }
    setFormError('');
    const order = placeOrderInquiry({ name, email, phone, address, city, pincode });
    setConfirmedId(order.id);
    setStep('confirmed');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#0A1B16]/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-l-[18px] overflow-hidden bg-[#EAE6DD] text-[#173D32] h-full flex flex-col border-l border-[#D7D4CB]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#D7D4CB]">
              <div>
                <h2 className="font-display text-2xl">
                  {step === 'checkout'
                    ? 'CHECKOUT'
                    : step === 'confirmed'
                    ? 'CONFIRMATION'
                    : `SHOPPING BAG (${summary.totalItems})`}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close Shopping Bag"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#173D32] hover:text-[#A5634B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {step === 'confirmed' && confirmedId ? (
                <div className="space-y-5 py-6">
                  <p className="text-xs tracking-[0.22em] uppercase text-[#567065]">
                    REQUEST RECORDED · {confirmedId}
                  </p>
                  <h3 className="font-display text-3xl">
                    MAN MODE ON
                  </h3>
                  <p className="text-sm text-[#252729] leading-relaxed">
                    Your garment selection has been logged for {name} ({city}). {summary.hasPendingPricing ? 'We’ll confirm the price and dispatch with you before anything ships.' : 'Dispatch details have been saved to your account.'}
                  </p>
                  <div className="pt-4 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onNavigate({ page: 'account' });
                      }}
                      className="w-full py-3.5 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.2em] uppercase font-medium"
                    >
                      View in Account
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full py-3.5 rounded-[18px] border border-[#173D32] text-[#173D32] text-xs tracking-[0.2em] uppercase"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-5">
                  <p className="font-display text-3xl text-[#173D32]">
                    YOUR BAG IS EMPTY
                  </p>
                  <p className="text-sm text-[#567065] max-w-xs mx-auto leading-relaxed">
                    You can pick a single shirt or pair it with our high-rise trousers.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onNavigate({ page: 'collections', filter: 'all' });
                    }}
                    className="px-7 py-3.5 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : step === 'bag' ? (
                <ul className="divide-y divide-[#D7D4CB]">
                  {items.map((item) => (
                    <li key={item.key} className="py-5 first:pt-0 flex gap-4">
                      {(() => {
                        const prod = ALL_PRODUCTS.find((p) => p.id === item.productId);
                        const thumb = prod?.realProductImages[0];
                        return (
                          <div
                            className="relative w-16 h-20 shrink-0 rounded-[18px] border border-[#D7D4CB] flex items-end p-1 bg-[#F4F2EE] overflow-hidden"
                            style={!thumb ? { backgroundColor: item.colourHex } : undefined}
                          >
                            {thumb && (
                              <img
                                src={thumb}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 w-full h-full object-contain p-1"
                              />
                            )}
                            <span className="relative z-10 text-[9px] tracking-[0.14em] uppercase bg-[#EAE6DD] text-[#173D32] px-1 py-0.5">
                              {item.size}
                            </span>
                          </div>
                        );
                      })()}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-xl leading-none">
                              {item.name}
                            </h3>
                            <p className="text-xs text-[#567065] mt-1">
                              Size {item.size}
                            </p>
                            {item.pairGroupId && (
                              <p className="text-[11px] text-[#567065] mt-1 tracking-[0.12em] uppercase">
                                Coordinated Pair Piece
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name} size ${item.size}`}
                            className="p-1 text-[#809288] hover:text-[#7C4A38] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-4">
                          <div className="inline-flex items-center rounded-[18px] overflow-hidden border border-[#C5C1BA] bg-[#F4F2EE]">
                            <button
                              type="button"
                              onClick={() => decrementItem(item.key)}
                              aria-label={`Decrease quantity for ${item.name} size ${item.size}`}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#D7D4CB] transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementItem(item.key)}
                              aria-label={`Increase quantity for ${item.name} size ${item.size}`}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#D7D4CB] transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-xs text-[#252729] tabular-nums text-right">
                            {formatProductPrice(
                              item.priceInr !== null ? item.priceInr * item.quantity : null,
                              'Pending Confirmation'
                            )}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <form id="bv-checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
                  <p className="text-xs text-[#567065] leading-relaxed pb-2 border-b border-[#D7D4CB]">
                    {summary.hasPendingPricing
                      ? 'Prices are not final yet. Leave your details and we’ll contact you first.'
                      : 'Complete your India delivery details to confirm your order.'}
                  </p>

                  <div>
                    <label htmlFor="chk-name" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="chk-email" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                        Email
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-phone" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                        Phone
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="chk-address" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                      Street Address
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="chk-city" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                        City
                      </label>
                      <input
                        id="chk-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-pin" className="block text-xs tracking-[0.16em] uppercase text-[#567065] mb-1.5">
                        PIN Code
                      </label>
                      <input
                        id="chk-pin"
                        type="text"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-[18px] bg-[#F4F2EE] border border-[#C5C1BA] text-sm tabular-nums focus:outline-none focus:border-[#173D32]"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs text-[#7C4A38]">
                      {formError}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="p-6 border-t border-[#D7D4CB] bg-[#F4F2EE] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#567065]">Estimated Subtotal</span>
                  <span className="font-medium tabular-nums">
                    {summary.hasPendingPricing && !summary.hasConfirmedPricing
                      ? 'Pending Confirmation'
                      : formatProductPrice(summary.confirmedSubtotalInr)}
                  </span>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-4 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="px-5 py-4 rounded-[18px] border border-[#173D32] text-[#173D32] text-xs tracking-[0.18em] uppercase"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="bv-checkout-form"
                      className="flex-1 py-4 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors"
                    >
                      Confirm Request
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// ===== SearchDrawer =====
// ============================================================================
interface SearchDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

function SearchDrawer({ onNavigate }: SearchDrawerProps) {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [isSearchOpen]);

  const results = useMemo(() => searchCatalogue(ALL_PRODUCTS, query), [query]);

  const handleSelect = (slug: string) => {
    closeSearch();
    onNavigate({ page: 'product', slug });
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Search Baza Vero">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-[#0A1B16]/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full rounded-b-[18px] overflow-x-hidden overflow-y-auto bg-[#EAE6DD] text-[#173D32] border-b border-[#D7D4CB] max-h-[85vh]"
          >
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-8">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#C5C1BA]">
                <div className="flex items-center gap-3 flex-1">
                  <Search className="w-5 h-5 text-[#567065] shrink-0" aria-hidden="true" />
                  <label htmlFor="bv-search-input" className="sr-only">
                    Search shirts and trousers
                  </label>
                  <input
                    ref={inputRef}
                    id="bv-search-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search colourways or garments (for example The Pine or The Ashes)"
                    className="w-full bg-transparent text-base sm:text-lg text-[#173D32] placeholder:text-[#809288] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close Search"
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#173D32] hover:text-[#A5634B]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Query Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#567065] mr-2">
                  Quick Filter:
                </span>
                {['The Pine', 'The Camel', 'The Aubergine', 'The Dusk', 'The Taupe', 'The Rosewood', 'The Charcoal', 'The Ashes', 'The Clay', 'The Wood'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 rounded-[18px] text-xs bg-[#F4F2EE] border border-[#D7D4CB] hover:border-[#173D32] transition-colors"
                  >
                    {term}
                  </button>
                ))}
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="px-2 py-1 text-xs text-[#A5634B] hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Results */}
              <div className="mt-8">
                {results.length === 0 ? (
                  <p className="py-8 text-sm text-[#567065]">
                    No garments matched “{query}”. Try The Pine, The Charcoal or another product name.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {results.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.slug)}
                        className="flex items-center gap-4 p-4 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] hover:border-[#173D32] text-left transition-colors"
                      >
                        <span
                          className="w-10 h-12 shrink-0 border border-[#173D32]/20"
                          style={{ backgroundColor: item.colourHex }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xl text-[#173D32]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#567065] truncate">{item.subtitle}</p>
                          <p className="text-[11px] text-[#252729] mt-1 tabular-nums">
                            {formatProductPrice(item.priceInr, 'Price Pending')}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// ===== ProductGallery =====
// ============================================================================
interface ProductGalleryProps {
  product: Product;
}

const PHOTO_COUNT: Record<string, number> = {
  'the-pine': 12,
  'the-camel': 12,
  'the-aubergine': 12,
  'the-dusk': 11,
  'the-taupe': 12,
  'the-rosewood': 12,
  'the-charcoal': 12,
  'the-ashes': 12,
  'the-clay': 12,
  'the-wood': 12,
};

function ProductGallery({ product }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const [magnify, setMagnify] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const stripRef = useRef<HTMLDivElement>(null);
  const total = PHOTO_COUNT[product.slug] ?? 0;
  const activeIndex = Math.min(index, Math.max(total - 1, 0));
  const photo = (i: number, suffix = '') => `/images/shop/${product.slug}/` + (i + 1) + suffix + '.jpg';

  useEffect(() => {
    setIndex(0);
    setMagnify(false);
    stripRef.current?.scrollTo({ top: 0 });
  }, [product.id]);

  const show = (i: number) => {
    const next = (i + total) % total;
    setIndex(next);
    setZoomed(false);
    const strip = stripRef.current;
    const thumb = strip?.children[next] as HTMLElement | undefined;
    if (strip && thumb) strip.scrollTo({ top: thumb.offsetTop - strip.clientHeight / 2 + thumb.clientHeight / 2, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!magnify) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMagnify(false);
      if (e.key === 'ArrowRight') show(activeIndex + 1);
      if (e.key === 'ArrowLeft') show(activeIndex - 1);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [magnify, activeIndex]);

  const round = 'rounded-full bg-[#F4F2EE]/95 text-[#173D32] shadow cursor-pointer flex items-center justify-center';
  const scrollStrip = (dir: number) => stripRef.current?.scrollBy({ top: dir * 240, behavior: 'smooth' });
  const step = 'shrink-0 h-7 text-[#173D32] cursor-pointer hover:bg-[#D7D4CB]/60 rounded-[8px]';

  return (
    <div data-no-reveal className="flex gap-2 sm:gap-3 items-stretch justify-center min-w-0 w-full">
      <div className="flex flex-col w-12 sm:w-[76px] shrink-0">
        <button type="button" aria-label="Scroll thumbnails up" onClick={() => scrollStrip(-1)} className={step}>▲</button>
        <div className="relative flex-1 min-h-0">
          <div ref={stripRef} data-lenis-prevent className="absolute inset-0 flex flex-col gap-2 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {Array.from({ length: total }, (_, i) => (
              <button key={i} type="button" onClick={() => show(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === activeIndex}
                className={`shrink-0 w-full aspect-[3/4] rounded-[10px] overflow-hidden border-2 cursor-pointer ${i === activeIndex ? 'border-[#173D32]' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                <img src={photo(i, '-t')} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <button type="button" aria-label="Scroll thumbnails down" onClick={() => scrollStrip(1)} className={step}>▼</button>
      </div>

      <div className="relative flex-1 min-w-0 aspect-[3/4] lg:max-w-[calc((100svh-180px)*0.75)] rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] overflow-hidden">
        <div className="w-full h-full">
          <img key={photo(activeIndex)} src={photo(activeIndex)} alt={`${product.name}, photo ${activeIndex + 1} of ${total}`} onClick={() => setMagnify(true)} className="w-full h-full object-cover cursor-zoom-in" />
        </div>
        <button type="button" aria-label="Previous photo" onClick={() => show(activeIndex - 1)} className={`${round} absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 text-xl`}>‹</button>
        <button type="button" aria-label="Next photo" onClick={() => show(activeIndex + 1)} className={`${round} absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 text-xl`}>›</button>
        <button type="button" aria-label="Magnify photo" title="Magnify" onClick={() => setMagnify(true)} className={`${round} absolute right-3 top-3 w-11 h-11`}>
          <Search className="w-5 h-5" />
        </button>
      </div>

      {magnify &&
        createPortal(
          <div role="dialog" aria-label="Magnified photo" data-lenis-prevent className="fixed inset-0 z-[200] bg-[#0C0A08]/95 flex items-center justify-center overflow-hidden">
            <div
              className={`relative h-[92svh] max-w-[96vw] aspect-[3/4] overflow-hidden ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              onClick={() => setZoomed((z) => !z)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
              }}
              style={{ touchAction: 'none' }}
            >
              <img src={photo(activeIndex)} alt={`${product.name}, magnified`} className="w-full h-full object-contain" style={{ transform: zoomed ? 'scale(2.5)' : 'none', transformOrigin: origin, transition: 'transform .3s ease' }} />
            </div>
            <button type="button" aria-label="Close" onClick={() => setMagnify(false)} className={`${round} absolute right-4 top-4 w-11 h-11 text-2xl`}>×</button>
            <button type="button" aria-label="Previous photo" onClick={() => show(activeIndex - 1)} className={`${round} absolute left-4 top-1/2 w-11 h-11 text-xl`}>‹</button>
            <button type="button" aria-label="Next photo" onClick={() => show(activeIndex + 1)} className={`${round} absolute right-4 top-1/2 w-11 h-11 text-xl`}>›</button>
          </div>,
          document.body,
        )}
    </div>
  );
}

// ============================================================================
// ===== Home =====
// ============================================================================
interface HomeProps {
  onNavigate: (route: AppRoute) => void;
}

function Home({ onNavigate }: HomeProps) {
  return (
    <main>
      {/* PAGE 1: WARDROBE SHOWROOM */}
      <InteractiveWardrobe onNavigate={onNavigate} />

      {/* TRANSITION CTA TO 04 · COORDINATED ARCHITECTURE */}
      <WardrobeTransitionCta />

      {/* PAGE 2: CINEMATIC HERO */}
      <Hero onNavigate={onNavigate} />

      {/* PAGE 5: FEATURED PRODUCTS */}
      <FeaturedCollection onNavigate={onNavigate} />

      {/* REMAINING WEBSITE SECTIONS */}
      <PairSection onNavigate={onNavigate} />
      <EditorialCampaign />
      <ProductDetailHighlights />
      <BrandStory onNavigate={onNavigate} />
      <FaqSection />
      <Newsletter />
    </main>
  );
}

// ============================================================================
// ===== CollectionViews =====
// ============================================================================
interface CollectionPageProps {
  initialFilter?: 'all' | 'shirt' | 'trouser' | 'pair';
  onNavigate: (route: AppRoute) => void;
}

function CollectionsPage({ initialFilter = 'all', onNavigate }: CollectionPageProps) {
  const [filter, setFilter] = useState<'all' | 'shirt' | 'trouser' | 'pair'>(initialFilter);

  const visibleProducts =
    filter === 'shirt'
      ? SHIRT_PRODUCTS
      : filter === 'trouser'
      ? TROUSER_PRODUCTS
      : ALL_PRODUCTS;

  return (
    <main className="tex pt-28 bg-[#EAE6DD] text-[#173D32]">
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-12 md:py-16 border-b border-[#D7D4CB]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
            COLLECTIONS
          </h1>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter collection">
            {(
              [
                { id: 'all', label: 'All Pieces' },
                { id: 'shirt', label: 'Shirts (6)' },
                { id: 'trouser', label: 'Trousers' },
                { id: 'pair', label: 'The Pair' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2.5 rounded-[18px] text-xs tracking-[0.18em] uppercase border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
                      : 'bg-[#F4F2EE] text-[#173D32] border-[#C5C1BA] hover:border-[#173D32]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filter === 'pair' ? (
        <PairSection onNavigate={onNavigate} />
      ) : (
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-14 md:py-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(slug) => onNavigate({ page: 'product', slug })}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function ShirtsPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const [selectedColour, setSelectedColour] = useState<string>('all');

  const items =
    selectedColour === 'all'
      ? SHIRT_PRODUCTS
      : SHIRT_PRODUCTS.filter((p) => p.slug === selectedColour);

  return (
    <main className="tex pt-28 pb-24 bg-[#EAE6DD] text-[#173D32]">
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-12 md:py-16 border-b border-[#D7D4CB]">
        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
          THE SIX SHIRTS
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#567065] max-w-xl leading-relaxed">
          Our six shirt colours share one relaxed formal cut.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedColour('all')}
            className={`px-4 py-2 rounded-[18px] text-xs tracking-[0.16em] uppercase border ${
              selectedColour === 'all'
                ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
                : 'bg-[#F4F2EE] text-[#173D32] border-[#C5C1BA]'
            }`}
          >
            All Colourways
          </button>
          {SHIRT_PRODUCTS.map((shirt) => (
            <button
              key={shirt.id}
              type="button"
              onClick={() => setSelectedColour(shirt.slug)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[18px] text-xs tracking-[0.14em] uppercase border ${
                selectedColour === shirt.slug
                  ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
                  : 'bg-[#F4F2EE] text-[#173D32] border-[#C5C1BA]'
              }`}
            >
              <span
                className="w-3 h-3 border border-black/20"
                style={{ backgroundColor: shirt.colourHex }}
                aria-hidden="true"
              />
              <span>{shirt.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(slug) => onNavigate({ page: 'product', slug })}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

function TrousersPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  return (
    <main className="tex pt-28 bg-[#EAE6DD] text-[#173D32]">
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-12 md:py-16 border-b border-[#D7D4CB]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              THE TROUSERS
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#567065] max-w-xl leading-relaxed">
              Our high-rise pleated trousers can be worn with every shirt.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'collections', filter: 'pair' })}
            className="px-7 py-3.5 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium w-fit whitespace-nowrap shrink-0 hover:bg-[#0F2820]"
          >
            Configure The Pair
          </button>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-14 md:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {TROUSER_PRODUCTS.map((trouser) => (
            <ProductCard
              key={trouser.id}
              product={trouser}
              onSelect={(slug) => onNavigate({ page: 'product', slug })}
            />
          ))}
        </div>
      </section>

      <PairSection onNavigate={onNavigate} />
    </main>
  );
}

// ============================================================================
// ===== ProductDetails =====
// ============================================================================
interface ProductDetailsProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
}

function ProductDetails({ slug, onNavigate }: ProductDetailsProps) {
  const product: Product =
    ALL_PRODUCTS.find((p) => p.slug === slug) ?? SHIRT_PRODUCTS[0];
  const [selectedTrouserId, setSelectedTrouserId] = useState(TROUSER_PRODUCTS[0].id);
  const trouser =
    TROUSER_PRODUCTS.find((t) => t.id === selectedTrouserId) ?? TROUSER_PRODUCTS[0];

  const { addItem, addPair } = useCart();

  const [selectedSize, setSelectedSize] = useState(product.sizes[1]?.label ?? product.sizes[0].label);
  const [trouserPairSize, setTrouserPairSize] = useState('32');
  const [quantity, setQuantity] = useState(1);
  const [showPairPicker, setShowPairPicker] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    setSelectedSize(product.sizes[1]?.label ?? product.sizes[0].label);
    setQuantity(1);
    setShowPairPicker(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product]);

  const relatedProducts =
    product.category === 'trouser'
      ? [
          ...TROUSER_PRODUCTS.filter((t) => t.id !== product.id),
          ...SHIRT_PRODUCTS.slice(0, 2),
        ].slice(0, 3)
      : SHIRT_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  const sizeGuide =
    product.category === 'trouser' ? SIZE_GUIDE_PLACEHOLDER.trouser : SIZE_GUIDE_PLACEHOLDER.shirt;

  return (
    <main className="tex pt-28 pb-24 bg-[#EAE6DD] text-[#173D32]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-[#D7D4CB] pb-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'collections', filter: 'all' })}
            className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#567065] hover:text-[#173D32]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>
          <span className="text-xs tracking-[0.18em] uppercase text-[#567065]">
            {product.category === 'shirt' ? 'Shirts' : 'Trousers'} · {product.name}
          </span>
        </div>

        {/* Main 2-Column Purchase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <ProductGallery product={product} />
          </div>

          {/* Right Purchase Module */}
          <div className="lg:col-span-5 space-y-7">
            <div>
              <h1 className="font-display text-5xl sm:text-6xl leading-none">
                {product.name}
              </h1>
              <p className="mt-4 text-base font-medium text-[#252729] tabular-nums">
                {formatProductPrice(product.priceInr, product.pricePlaceholderLabel)}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#252729] leading-relaxed">
              {product.shortDescription}
            </p>
            <p className="text-sm text-[#567065] leading-relaxed">
              {product.editorialNote}
            </p>

            {/* Colourway Selection */}
            <div className="pt-5 border-t border-[#D7D4CB]">
              <div className="flex items-center justify-between text-xs tracking-[0.18em] uppercase mb-3">
                <span className="text-[#567065]">Colour</span>
                <span className="text-[#173D32] font-medium">{product.colourName}</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {(product.category === 'shirt' ? SHIRT_PRODUCTS : TROUSER_PRODUCTS).map((item) => {
                  const active = item.id === product.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate({ page: 'product', slug: item.slug })}
                      aria-label={`Switch to ${item.name}`}
                      title={item.name}
                      className={`flex items-center gap-2 px-3 py-2 rounded-[18px] border text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#173D32] bg-[#F4F2EE] font-medium'
                          : 'border-[#D7D4CB] hover:border-[#173D32]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 border border-[#173D32]/25"
                        style={{ backgroundColor: item.colourHex }}
                        aria-hidden="true"
                      />
                      <span>
                        {item.category === 'shirt'
                          ? item.name
                          : item.colourName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection & Size Guide */}
            <div className="pt-5 border-t border-[#D7D4CB]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs tracking-[0.18em] uppercase text-[#567065]">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#173D32] hover:text-[#A5634B] transition-colors"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size.label;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.available}
                      onClick={() => setSelectedSize(size.label)}
                      className={`h-11 rounded-[18px] text-xs tracking-[0.16em] uppercase border tabular-nums transition-colors ${
                        active
                          ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32] font-medium'
                          : size.available
                          ? 'bg-[#F4F2EE] text-[#173D32] border-[#C5C1BA] hover:border-[#173D32]'
                          : 'bg-[#D7D4CB]/50 text-[#809288] border-[#D7D4CB] cursor-not-allowed'
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Add to Bag */}
            <div className="pt-5 border-t border-[#D7D4CB] space-y-3">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-[18px] overflow-hidden border border-[#C5C1BA] bg-[#F4F2EE] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center hover:bg-[#D7D4CB] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm tabular-nums font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center hover:bg-[#D7D4CB] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addItem(product, selectedSize, quantity)}
                  className="flex-1 h-12 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors"
                >
                  Add to Bag
                </button>
              </div>

              {/* Shop The Pair Option */}
              {product.category === 'shirt' && (
                <div className="p-4 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-lg">
                        SHOP THE PAIR
                      </p>
                      <p className="text-xs text-[#567065]">
                        Combine {product.name} with one of our trousers.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPairPicker((v) => !v)}
                      className="text-xs tracking-[0.16em] uppercase text-[#173D32] font-medium whitespace-nowrap"
                    >
                      {showPairPicker ? 'Hide' : 'Configure Pair'}
                    </button>
                  </div>

                  {showPairPicker && (
                    <div className="pt-3 border-t border-[#D7D4CB] space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#567065]">Select Trouser</span>
                        <span className="font-medium">{trouser.name}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {TROUSER_PRODUCTS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTrouserId(t.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[18px] text-xs border cursor-pointer ${
                              trouser.id === t.id
                                ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
                                : 'bg-[#EAE6DD] text-[#173D32] border-[#C5C1BA]'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 border border-black/20"
                              style={{ backgroundColor: t.colourHex }}
                              aria-hidden="true"
                            />
                            <span>{t.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#567065]">Trouser Waist Size</span>
                        <span className="tabular-nums font-medium">{trouserPairSize}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {trouser.sizes.map((ts) => (
                          <button
                            key={ts.label}
                            type="button"
                            onClick={() => setTrouserPairSize(ts.label)}
                            className={`px-3 py-1.5 rounded-[18px] text-xs border tabular-nums cursor-pointer ${
                              trouserPairSize === ts.label
                                ? 'bg-[#173D32] text-[#EAE6DD] border-[#173D32]'
                                : 'bg-[#EAE6DD] text-[#173D32] border-[#C5C1BA]'
                            }`}
                          >
                            {ts.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addPair(product, selectedSize, trouser, trouserPairSize, quantity)
                        }
                        className="w-full py-3 rounded-[18px] bg-[#A5634B] text-[#FEFEFE] text-xs tracking-[0.2em] uppercase font-medium hover:bg-[#7C4A38] transition-colors"
                      >
                        Add Complete Pair to Bag
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Product Details Table */}
            <div className="pt-6 border-t border-[#D7D4CB]">
              <h2 className="font-display text-xl mb-4">
                PRODUCT DETAILS
              </h2>
              <dl className="divide-y divide-[#D7D4CB] text-sm">
                {product.details.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#567065]">{spec.label}</dt>
                    <dd className={spec.isPlaceholder ? 'text-[#809288] text-xs' : 'text-[#173D32]'}>
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Shipping & Returns Info */}
            <div className="pt-6 border-t border-[#D7D4CB] space-y-2">
              <h2 className="font-display text-xl">
                SHIPPING & RETURNS
              </h2>
              <p className="text-xs text-[#567065] leading-relaxed">
                Dispatch and exchange details will be published before launch.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'policy', topic: 'shipping' })}
                className="text-xs tracking-[0.16em] uppercase text-[#173D32] border-b border-[#173D32] pb-0.5 hover:text-[#A5634B] hover:border-[#A5634B]"
              >
                Read Shipping Policy
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-24 pt-16 border-t border-[#D7D4CB]">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl">
                RELATED PRODUCTS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: product.category === 'trouser' ? 'trousers' : 'shirts' })}
              className="text-xs tracking-[0.18em] uppercase border-b border-[#173D32] pb-1 cursor-pointer"
            >
              {product.category === 'trouser' ? 'All Trousers' : 'All Six Shirts'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelect={(s) => onNavigate({ page: 'product', slug: s })}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B16]/70"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div className="w-full max-w-xl rounded-[18px] bg-[#EAE6DD] text-[#173D32] border border-[#D7D4CB] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#D7D4CB]">
              <h2 className="font-display text-2xl">
                {product.category === 'trouser' ? 'TROUSER SIZE GUIDE' : 'SHIRT SIZE GUIDE'}
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close Size Guide"
                className="p-2 text-[#173D32]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-4 text-xs text-[#567065] leading-relaxed">{sizeGuide.note}</p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#173D32]">
                    {sizeGuide.columns.map((col) => (
                      <th key={col} className="py-2.5 pr-4 font-medium uppercase tracking-[0.14em]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D7D4CB]">
                  {sizeGuide.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className="py-2.5 pr-4 text-[#252729]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// ============================================================================
// ===== BrandPages =====
// ============================================================================
const ABOUT_STORY = [
  { src: '/images/about/1.jpg', title: 'Why I started BAZA VERO.', text: 'I started BAZA VERO for the man who shows up and does the work. I wanted the moment you get dressed to feel like a switch, so that you move from getting ready to being ready. That idea is what we call Man Mode On, and it guides everything we make and say.', alt: 'A full view of the grey trousers with a white shirt.' },
  { src: '/images/about/2.jpg', title: 'What we make for you.', text: 'We make loose-fit formal shirts and high-rise pleated trousers, and we design them to be worn together. You can also choose a shirt on its own. I want formal clothing to feel relaxed yet structured, professional yet personal, and minimal without being plain.', alt: 'A man sits in the rose shirt with black trousers.' },
  { src: '/images/about/3.jpg', title: 'Who we make it for.', text: 'You may be starting your first job, leading a team or building a company of your own. Your day can move from a meeting to a dinner without a break. I want one dependable set of clothes to carry you through it, so that dressing is one decision fewer.', alt: 'The deep purple shirt worn with cream trousers.' },
  { src: '/images/about/4.jpg', title: 'What we believe about manhood.', text: 'To me, manhood means showing up, doing the work and carrying responsibility. It is never about dominance or display. We will not shame anyone for how he dresses, works or rests, because confidence does not need to put another man down.', alt: 'The back pocket of the black trousers.' },
  { src: '/images/about/5.jpg', title: 'What you can expect from us.', text: 'Many established formal brands lean on their heritage, and we would rather be judged by how ready you feel. We rely on clean design, considered shapes and quiet colour instead of loud logos. We will speak to you plainly, and we will not rush you with false urgency.', alt: 'A close view of the brown shirt.' },
];

function AboutPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  return (
    <main className="tex pt-28 bg-[#EAE6DD] text-[#252729]">
      <section aria-label="About BAZA VERO" className="relative w-full bg-[#6E2B25] text-[#EAE6DD] overflow-hidden">
        <img
          src="/images/editorial/about-hero.jpg"
          alt="A man in an aubergine shirt and graphite trousers sits in a leather armchair."
          width={2576}
          height={1438}
          className="block w-full h-[80svh] min-h-[560px] object-cover object-[78%_top] md:h-auto md:min-h-0"
        />
        <div className="absolute inset-0 flex flex-col justify-end md:justify-center px-6 sm:px-10 lg:px-16 pb-10 md:pb-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent md:bg-none">
          <div className="md:w-[42%] space-y-4 lg:space-y-6">
            <img src="/images/about/logo-mark.svg" alt="BAZA VERO bird logo" className="w-24 lg:w-40 -ml-6 lg:-ml-10 brightness-0 invert-[0.92]" />
            <h1 className="type-h2 font-display">We make clothes that put you in work mode.</h1>
            <p className="max-w-md text-sm lg:text-lg leading-relaxed">BAZA VERO is an Indian formalwear brand for men, established in 2026.</p>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-14 md:py-20 space-y-16 md:space-y-24">
        {ABOUT_STORY.map((part, i) => (
          <section key={part.title} className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-14 items-center">
            <div className={`md:col-span-6 space-y-4 ${i % 2 ? 'md:order-2' : ''}`}>
              <h2 className="font-display text-3xl lg:text-4xl leading-[1.05] text-[#173D32]">{part.title}</h2>
              <p className="text-base lg:text-lg leading-[1.75] max-w-xl">{part.text}</p>
            </div>
            <figure className={`md:col-span-6 overflow-hidden rounded-[18px] ${['aspect-[3/4] w-full max-w-[420px]', 'aspect-[4/5] w-full max-w-[460px]', 'aspect-[5/4] w-full', 'aspect-[3/4] w-full max-w-[380px]', 'aspect-square w-full max-w-[500px]'][i]} mx-auto`}>
              <img src={part.src} alt={part.alt} loading="lazy" className="w-full h-full object-cover" />
            </figure>
          </section>
        ))}

        <footer className="border-t border-[#252729]/20 pt-10">
          <p className="font-display text-3xl leading-none">Bhanu Prakash</p>
          <p className="mt-2 text-sm">Founder, BAZA VERO</p>
          <img src="/images/about/signature.png" alt="Signature of Bhanu Prakash" className="mt-5 w-56 sm:w-72" />
          <button type="button" onClick={() => onNavigate({ page: 'collections', filter: 'all' })} className="mt-10 px-7 py-3.5 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.2em] uppercase cursor-pointer">
            See the collection
          </button>
        </footer>
      </div>
    </main>
  );
}

function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Sizing & Catalogue Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !validateEmailAddress(email) || !message.trim()) {
      setError('Provide your name, a valid email address, and your message.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <main className="tex pt-28 pb-24 bg-[#EAE6DD] text-[#173D32]">
      <div className="max-w-[1100px] mx-auto px-6 sm:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="font-display text-5xl sm:text-6xl leading-[0.95]">
            CONTACT BAZA VERO
          </h1>
          <p className="text-sm text-[#567065] leading-relaxed">
            You can ask us about fit, sizes or the launch.
          </p>
          <div className="pt-6 border-t border-[#D7D4CB] space-y-3 text-sm">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#567065]">Studio Email</p>
              <p className="mt-1">concierge@bazavero.in</p>
            </div>
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#567065]">Region</p>
              <p className="mt-1">India · ESTD 2026</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] p-6 sm:p-10">
          {sent ? (
            <div className="py-10 space-y-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#567065]">MESSAGE RECEIVED</p>
              <h2 className="font-display text-3xl">THANK YOU, {name.toUpperCase()}.</h2>
              <p className="text-sm text-[#252729]">
                Your inquiry regarding {subject} has been recorded. Our team will respond at {email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="text-xs tracking-[0.18em] uppercase border-b border-[#173D32] pb-0.5"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="cnt-name" className="block text-xs tracking-[0.18em] uppercase text-[#567065] mb-1.5">
                  Name
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-[18px] bg-[#EAE6DD] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label htmlFor="cnt-email" className="block text-xs tracking-[0.18em] uppercase text-[#567065] mb-1.5">
                  Email
                </label>
                <input
                  id="cnt-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-[18px] bg-[#EAE6DD] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label htmlFor="cnt-subject" className="block text-xs tracking-[0.18em] uppercase text-[#567065] mb-1.5">
                  Topic
                </label>
                <select
                  id="cnt-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-11 px-4 rounded-[18px] bg-[#EAE6DD] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                >
                  <option value="Sizing & Catalogue Inquiry">Sizing & Catalogue Inquiry</option>
                  <option value="The Pair Release Inquiry">The Pair Release Inquiry</option>
                  <option value="Shipping & Exchanges">Shipping & Exchanges</option>
                  <option value="Press & Partnerships">Press & Partnerships</option>
                </select>
              </div>

              <div>
                <label htmlFor="cnt-message" className="block text-xs tracking-[0.18em] uppercase text-[#567065] mb-1.5">
                  Message
                </label>
                <textarea
                  id="cnt-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-4 rounded-[18px] bg-[#EAE6DD] border border-[#C5C1BA] text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#7C4A38]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="px-8 py-3.5 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.22em] uppercase font-medium hover:bg-[#0F2820] transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

function AccountPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const { orders, summary, openCart } = useCart();

  return (
    <main className="tex pt-28 pb-24 bg-[#EAE6DD] text-[#173D32]">
      <div className="max-w-[1100px] mx-auto px-6 sm:px-10 py-12 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D7D4CB]">
          <div>
            <h1 className="font-display text-5xl">ACCOUNT</h1>
          </div>
          <button
            type="button"
            onClick={openCart}
            className="px-6 py-3 rounded-[18px] bg-[#173D32] text-[#EAE6DD] text-xs tracking-[0.2em] uppercase whitespace-nowrap"
          >
            Open Bag ({summary.totalItems})
          </button>
        </div>

        <div>
          <h2 className="font-display text-2xl mb-4">
            LOGGED REQUESTS & ORDERS
          </h2>
          {orders.length === 0 ? (
            <div className="p-8 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] space-y-4">
              <p className="text-sm text-[#567065]">
                No garment orders or release requests have been recorded on this device yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'collections', filter: 'all' })}
                className="text-xs tracking-[0.18em] uppercase border-b border-[#173D32] pb-0.5"
              >
                Explore Release 01 →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-6 rounded-[18px] bg-[#F4F2EE] border border-[#D7D4CB] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7D4CB] pb-3">
                    <span className="font-display text-xl tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-xs text-[#567065]">{order.status}</span>
                  </div>
                  <p className="text-xs text-[#567065]">
                    {order.customerName} · {order.city} ·{' '}
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>
                  <ul className="text-sm space-y-1">
                    {order.items.map((item) => (
                      <li key={item.key} className="tabular-nums">
                        {item.quantity} × {item.name} (Size {item.size})
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

const POLICY_COPY: Record<
  'shipping' | 'returns' | 'privacy' | 'terms',
  { title: string; subtitle: string; body: string[] }
> = {
  shipping: {
    title: 'SHIPPING INFORMATION',
    subtitle: 'India Dispatch Framework',
    body: [
      'Official shipping timelines, courier partners, and dispatch terms across India will be published here prior to commercial release.',
      'No delivery guarantees or promotional shipping claims are made until final fulfilment schedules are confirmed.',
    ],
  },
  returns: {
    title: 'RETURNS AND EXCHANGES',
    subtitle: 'Garment Inspection & Fit Exchanges',
    body: [
      'Size exchange windows and return eligibility requirements will be confirmed upon final catalogue launch.',
      'All garments returned for exchange must remain unworn with original Baza Vero tags attached.',
    ],
  },
  privacy: {
    title: 'PRIVACY POLICY',
    subtitle: 'Client Information Stewardship',
    body: [
      'Baza Vero respects client privacy. Information submitted for collection updates or garment release requests is used solely to communicate regarding Baza Vero releases and orders.',
    ],
  },
  terms: {
    title: 'TERMS AND CONDITIONS',
    subtitle: 'Baza Vero India · ESTD 2026',
    body: [
      'Product specifications, pricing, and availability shown during pre-release preview are subject to final catalogue confirmation.',
      'All Baza Vero brand marks, Pacific Baza emblem artwork, and typography remain the intellectual property of Baza Vero.',
    ],
  },
};

function PolicyPage({
  topic,
  onNavigate,
}: {
  topic: 'shipping' | 'returns' | 'privacy' | 'terms';
  onNavigate: (route: AppRoute) => void;
}) {
  const data = POLICY_COPY[topic];
  return (
    <main className="tex pt-28 pb-24 bg-[#EAE6DD] text-[#173D32]">
      <div className="max-w-[820px] mx-auto px-6 sm:px-10 py-12 space-y-6">
        <h1 className="font-display text-5xl">{data.title}</h1>
        <div className="pt-4 border-t border-[#D7D4CB] space-y-4 text-base text-[#252729] leading-relaxed">
          {data.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="pt-6">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="text-xs tracking-[0.2em] uppercase border-b border-[#173D32] pb-1"
          >
            Return Home
          </button>
        </div>
      </div>
    </main>
  );
}

// ============================================================================
// ===== App =====
// ============================================================================
function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'home' };
  const [segment, param] = hash.split('/');
  if (segment === 'collections') {
    const filter =
      param === 'shirt' || param === 'trouser' || param === 'pair' ? param : 'all';
    return { page: 'collections', filter };
  }
  if (segment === 'shirts') return { page: 'shirts' };
  if (segment === 'trousers') return { page: 'trousers' };
  if (segment === 'product' && param) return { page: 'product', slug: param };
  if (segment === 'about') return { page: 'about' };
  if (segment === 'contact') return { page: 'contact' };
  if (segment === 'account') return { page: 'account' };
  if (
    segment === 'policy' &&
    (param === 'shipping' || param === 'returns' || param === 'privacy' || param === 'terms')
  ) {
    return { page: 'policy', topic: param };
  }
  return { page: 'home' };
}

function serializeHashRoute(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'collections':
      return route.filter && route.filter !== 'all'
        ? `#/collections/${route.filter}`
        : '#/collections';
    case 'shirts':
      return '#/shirts';
    case 'trousers':
      return '#/trousers';
    case 'product':
      return `#/product/${route.slug}`;
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'account':
      return '#/account';
    case 'policy':
      return `#/policy/${route.topic}`;
  }
}

// ===== Scroll reveal: content fades in as it enters the screen and out as it leaves =====
function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const show = (entries: IntersectionObserverEntry[]) =>
      entries.forEach((e) => ((e.target as HTMLElement).dataset.rv = e.isIntersecting ? 'in' : e.boundingClientRect.top < window.innerHeight / 2 ? 'up' : 'out'));
    const body = new IntersectionObserver(show, { rootMargin: '-12% 0px -6% 0px' });
    const foot = new IntersectionObserver(show);
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll('main :is(h1,h2,h3,p,figure,img,article), footer :is(h2,h3,p,ul,img)').forEach((el) => {
        if (seen.has(el) || el.closest('[aria-label="BAZA VERO Interactive Wardrobe Showroom"], [role="dialog"], [data-no-reveal]')) return;
        if (el.parentElement?.closest('[data-rv]')) return;
        seen.add(el);
        (el.closest('footer') ? foot : body).observe(el);
        (el as HTMLElement).dataset.rv = 'out';
        (el as HTMLElement).style.transitionDelay = `${(Array.from(el.parentElement?.children ?? []).indexOf(el) % 4) * 50}ms`;
      });
    scan();
    let queued = 0;
    const changes = new MutationObserver(() => {
      if (!queued) queued = window.setTimeout(() => { queued = 0; scan(); }, 200);
    });
    changes.observe(document.body, { childList: true, subtree: true });
    return () => { body.disconnect(); foot.disconnect(); changes.disconnect(); };
  }, []);
}

function AppShell() {
  useScrollReveal();
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const scrolled = useScrollPosition(48);

  useSmoothScroll(true);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextHash = serializeHashRoute(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#EAE6DD] text-[#173D32]">
      <Loader />
      <Navbar currentRoute={route} scrolled={scrolled} onNavigate={navigate} />

      <div className="flex-1">
        {route.page === 'home' && <Home onNavigate={navigate} />}
        {route.page === 'collections' && (
          <CollectionsPage
            key={route.filter ?? 'all'}
            initialFilter={route.filter}
            onNavigate={navigate}
          />
        )}
        {route.page === 'shirts' && <ShirtsPage onNavigate={navigate} />}
        {route.page === 'trousers' && <TrousersPage onNavigate={navigate} />}
        {route.page === 'product' && (
          <ProductDetails slug={route.slug} onNavigate={navigate} />
        )}
        {route.page === 'about' && <AboutPage onNavigate={navigate} />}
        {route.page === 'contact' && <ContactPage />}
        {route.page === 'account' && <AccountPage onNavigate={navigate} />}
        {route.page === 'policy' && (
          <PolicyPage topic={route.topic} onNavigate={navigate} />
        )}
      </div>

      <Footer onNavigate={navigate} />
      <CartDrawer onNavigate={navigate} />
      <SearchDrawer onNavigate={navigate} />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
