// Menu categories and their URL slugs.
//
// Each category lives at /categories/<slug>, for example:
//   Mains  ->  /categories/main
//   Drinks ->  /categories/drinks
//
// The list itself is managed from Admin -> Categories and stored in
// OrderContext (localStorage key "nh-categories"). The objects below are the
// defaults used on first visit and by "Restore defaults".
//
// Dishes store their category's English `name`, so renaming a category in the
// admin panel renames the dishes' category with it.
//
// "aliases" are extra spellings that redirect to the canonical slug.

export const DEFAULT_CATEGORIES = [
  {
    id: 'starters',
    name: 'Starters',
    nameFi: 'Alkuruoat',
    slug: 'starters',
    aliases: [],
    desc: 'Small bites to wake up your appetite.',
    descFi: 'Pieniä paloja herättämään ruokahalu.',
    img: '',
  },
  {
    id: 'main',
    name: 'Mains',
    nameFi: 'Pääruoat',
    slug: 'main',
    aliases: ['mains'],
    desc: 'Hearty dishes cooked over open flame.',
    descFi: 'Tukevaa ruokaa avotulelta.',
    img: '',
  },
  {
    id: 'desserts',
    name: 'Desserts',
    nameFi: 'Jälkiruoat',
    slug: 'desserts',
    aliases: [],
    desc: 'Sweet endings with Nordic berries.',
    descFi: 'Makea päätös pohjoisilla marjoilla.',
    img: '',
  },
  {
    id: 'drinks',
    name: 'Drinks',
    nameFi: 'Juomat',
    slug: 'drinks',
    aliases: [],
    desc: 'Warm and refreshing pours from the north.',
    descFi: 'Lämpimiä ja raikkaita juomia pohjoisesta.',
    img: '',
  },
  {
    id: 'family-deals',
    name: 'Family Deals',
    nameFi: 'Perhepakkaukset',
    slug: 'family-deals',
    aliases: ['family-deal'],
    desc: 'Generous spreads made for sharing around the table.',
    descFi: 'Reiluja annoksia koko pöydälle jaettavaksi.',
    img: '',
  },
  {
    id: 'sweets',
    name: 'Sweets',
    nameFi: 'Makeat herkut',
    slug: 'sweets',
    aliases: [],
    desc: 'Pastries, cakes and treats with a Nordic twist.',
    descFi: 'Leivonnaisia, kakkuja ja herkkuja pohjoiseen tapaan.',
    img: '',
  },
  {
    id: 'chefs-specials',
    name: "Chef's Specials",
    nameFi: 'Keittiön erikoisuudet',
    slug: 'chefs-specials',
    aliases: ['chef-specials'],
    desc: 'Limited dishes crafted by our chefs over open fire.',
    descFi: 'Keittiömme erikoisuuksia avotulelta.',
    img: '',
  },
];

// URL-safe slug from any text: "Chef's Specials" -> "chefs-specials".
export function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Find a category from a URL slug (canonical slugs win over aliases).
export function findCategoryBySlug(categories, slug) {
  const value = String(slug || '').toLowerCase();
  return (
    categories.find((category) => category.slug === value) ||
    categories.find((category) => (category.aliases || []).includes(value)) ||
    null
  );
}

// Build the canonical URL for a category name, e.g. "Mains" -> "/categories/main".
export function categoryPath(categories, name) {
  const category = categories.find((entry) => entry.name === name);
  return category ? `/categories/${category.slug}` : '/menu';
}

// Category name in the interface language.
export function categoryLabel(category, lang) {
  if (!category) return '';
  return lang === 'fi' ? category.nameFi || category.name : category.name;
}

// Category description in the interface language.
export function categoryDesc(category, lang) {
  if (!category) return '';
  return lang === 'fi' ? category.descFi || category.desc : category.desc;
}
