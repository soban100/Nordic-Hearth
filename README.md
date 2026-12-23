# Nordic Hearth

Premium Nordic restaurant website built with **Vite + React + Tailwind CSS** and **React Router v6**.
Includes a bilingual (EN / FI) public site, online ordering, and a standalone admin panel.

## Folder structure

```
project/
├── public/                          # (add static files here when needed, e.g. images/, videos/)
├── src/
│   ├── components/
│   │   ├── layout/                  # Shell shared across public pages
│   │   │   ├── Navbar.jsx           # Brand, navigation, EN/FI toggle, cart badge
│   │   │   ├── Footer.jsx           # Links, hours, contact info
│   │   │   └── LoginModal.jsx       # Admin login dialog
│   │   │
│   │   ├── home/                    # Home page sections
│   │   │   ├── HeroSection.jsx
│   │   │   ├── StorySection.jsx     # Story + stats (also exports <Reveal />)
│   │   │   ├── ExperienceBanner.jsx
│   │   │   ├── WhyChooseUs.jsx
│   │   │   ├── SignatureDishes.jsx  # Signature dishes (admin-managed) + DietBadge
│   │   │   ├── BuffetSection.jsx
│   │   │   ├── SpecialOffersSection.jsx
│   │   │   ├── CateringSection.jsx
│   │   │   ├── ReviewsSection.jsx
│   │   │   └── LocationsContact.jsx
│   │   │
│   │   ├── order/                   # Online ordering flow
│   │   │   ├── OrderDrawer.jsx      # Slide-over cart & checkout form
│   │   │   └── OrderModal.jsx       # Order confirmation popup
│   │   │
│   │   └── admin/                   # Admin panel sections & shared widgets
│   │       ├── ui.jsx               # Shared primitives (Field, Select, Modal, IconButton...)
│   │       ├── InboxSection.jsx     # Orders + messages inbox
│   │       ├── MenuSection.jsx      # Dishes + Signature Dishes CRUD
│   │       ├── CategoriesSection.jsx
│   │       ├── BuffetSection.jsx
│   │       ├── DealsSection.jsx
│   │       ├── GallerySection.jsx
│   │       ├── CateringSection.jsx
│   │       ├── LocationsSection.jsx
│   │       ├── ContactSection.jsx
│   │       ├── NotificationBell.jsx # Bell dropdown, toasts, ringtones
│   │       └── OrderAlerts.jsx      # Overdue New Order alerts
│   │
│   ├── pages/                       # Route-level pages
│   │   ├── HomePage.jsx             # Composes components/home/*
│   │   ├── OrderPage.jsx            # /menu and /categories/:slug
│   │   ├── DealsPage.jsx            # /deals
│   │   ├── GalleryPage.jsx          # /gallery
│   │   ├── AdminPage.jsx            # /admin and /admin/:section (login-guarded shell)
│   │   └── NotFoundPage.jsx
│   │
│   ├── context/
│   │   └── OrderContext.jsx         # Cart, orders, messages, menu, signature dishes,
│   │                                # categories, content + EN/FI language (localStorage)
│   │
│   ├── data/                        # Static defaults & translations
│   │   ├── auth.js                  # Admin credentials & storage key
│   │   ├── categories.js            # Default menu categories + helpers
│   │   ├── copy.js                  # EN / FI interface copy
│   │   ├── deals.js                 # Special deals defaults
│   │   ├── defaultContent.js        # Default editable page content
│   │   ├── gallery.js               # Gallery image defaults
│   │   ├── menuItems.js             # Default dishes
│   │   └── siteData.js              # Stats, reviews, locations, contact details
│   │
│   ├── utils/
│   │   └── formatters.js            # formatPrice, createOrderId, formatDateTime
│   │
│   ├── App.jsx                      # Routes + providers
│   ├── index.css                    # Tailwind layers + custom animations
│   └── main.jsx                     # App entry
│
├── jsconfig.json                    # Editor support for the "@/" import alias
├── vite.config.js                   # Vite config ("@" -> ./src)
├── tailwind.config.js               # Theme tokens (noir, cream, gold, forest...)
└── package.json
```

## Conventions

- **Imports use the `@/` alias** (mapped to `src/` in `vite.config.js` and `jsconfig.json`),
  e.g. `import { useOrders } from '@/context/OrderContext'`. No `../../` chains.
- **Feature folders** under `components/`: `layout`, `home`, `order`, `admin`.
  A new home section goes in `components/home/`; a new admin screen goes in
  `components/admin/` and is registered in `pages/AdminPage.jsx`.
- **Pages** in `src/pages/` only wire routes/layout; reusable UI lives in `components/`.
- **Copy**: every user-facing string is added to both `en` and `fi` in `src/data/copy.js`.
- **Formatting**: use `@/utils/formatters` (`formatPrice`, `formatDateTime`, `createOrderId`)
  instead of inline `toFixed(2)` / `toLocaleString`.
- **State**: all persistent data (cart, orders, menu, signature dishes, content, language)
  lives in `OrderContext` and is saved to `localStorage` under `nh-*` keys.

## Routes

Public: `/`, `/story`, `/buffet`, `/catering`, `/locations`, `/contact`, `/menu`,
`/categories/:slug`, `/deals`, `/gallery`.
Admin: `/admin` (Inbox) and `/admin/:section` — sections: `inbox`, `menu`, `categories`,
`buffet`, `deals`, `gallery`, `catering`, `locations`, `contact`.

Admin login: username `admin`, password `nordic123`.

## Scripts

```bash
npm run dev       # start dev server
npm run build     # production build -> dist/
npm run preview   # preview production build
npm run lint      # eslint
```
