// Default (editable) content for the sections managed from the admin panel.
// The admin panel loads these defaults, lets staff edit them, and the edited
// copy is saved in localStorage through OrderContext.
//
// Text nodes that exist in both languages are stored as { en, fi }.
// Shared fields (image URLs, alt text, theme keys) sit next to them.

import { copy } from '@/data/copy';
import { siteData } from '@/data/siteData';

const clone = (value) => JSON.parse(JSON.stringify(value));

// Contact form topics. Each topic carries a stable id and the inbox category
// (feedback / service / help) that messages on this topic are filed under.
export const DEFAULT_CONTACT_TOPICS = [
  { id: 'experience', category: 'feedback', en: 'Dining Experience', fi: 'Ravintolakokemus' },
  { id: 'feedback', category: 'feedback', en: 'Feedback', fi: 'Palaute' },
  { id: 'service', category: 'service', en: 'Catering & Events', fi: 'Tilaisuuspalvelu' },
  { id: 'help', category: 'help', en: 'Order Help', fi: 'Tilausapu' },
  { id: 'other', category: 'feedback', en: 'Other', fi: 'Muu' },
];

// Inbox categories for contact messages.
export const MESSAGE_CATEGORIES = ['feedback', 'service', 'help'];

const pick = (source, keys) =>
  keys.reduce((result, key) => {
    result[key] = source[key] ?? '';
    return result;
  }, {});

const BUFFET_FIELDS = [
  'heading',
  'title',
  'body',
  'badge',
  'hoursLabel',
  'hours',
  'priceLabel',
  'price',
  'order',
  'catering',
];

const CATERING_TEXT_FIELDS = ['heading', 'title', 'book'];
const LOCATION_TEXT_FIELDS = ['heading', 'title'];

function makeContact(lang) {
  const { topics, ...rest } = copy[lang].contact;
  // `topics` is replaced by the shared topic list at the top of `contact`;
  // the old per-language string list is no longer used.
  void topics;
  return clone(rest);
}

function makeCateringOptions() {
  return ['corporate', 'private', 'wedding'].map((key, index) => {
    const base = siteData.cateringOptions[index];
    return {
      id: key,
      img: base.img,
      alt: base.alt,
      title: { en: copy.en.catering[key + 'Title'], fi: copy.fi.catering[key + 'Title'] },
      body: { en: copy.en.catering[key + 'Body'], fi: copy.fi.catering[key + 'Body'] },
    };
  });
}

export const defaultContent = {
  buffet: {
    img: siteData.images.catering,
    alt: siteData.images.cateringAlt,
    en: pick(copy.en.buffet, BUFFET_FIELDS),
    fi: pick(copy.fi.buffet, BUFFET_FIELDS),
  },

  catering: {
    en: pick(copy.en.catering, CATERING_TEXT_FIELDS),
    fi: pick(copy.fi.catering, CATERING_TEXT_FIELDS),
    options: makeCateringOptions(),
  },

  locations: {
    en: pick(copy.en.locations, LOCATION_TEXT_FIELDS),
    fi: pick(copy.fi.locations, LOCATION_TEXT_FIELDS),
    items: siteData.locations.map((loc, index) => ({
      id: 'loc-' + (index + 1),
      city: loc.city,
      address: loc.address,
      hours: { en: loc.hours, fi: loc.hoursFi },
    })),
  },

  contact: {
    // Shared topics (each with an English + Finnish label and an inbox category).
    topics: clone(DEFAULT_CONTACT_TOPICS),
    en: makeContact('en'),
    fi: makeContact('fi'),
  },

  deals: {
    en: { title: copy.en.deals.title, tagline: copy.en.deals.tagline },
    fi: { title: copy.fi.deals.title, tagline: copy.fi.deals.tagline },
  },

  gallery: {
    en: { title: copy.en.gallery.title, tagline: copy.en.gallery.tagline },
    fi: { title: copy.fi.gallery.title, tagline: copy.fi.gallery.tagline },
  },
};
