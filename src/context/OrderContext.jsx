import { createContext, useContext, useEffect, useState } from 'react';
import { menuItems } from '@/data/menuItems';
import { DEFAULT_CATEGORIES } from '@/data/categories';
import { deals as defaultDeals } from '@/data/deals';
import { galleryImages as defaultGallery } from '@/data/gallery';
import { defaultContent } from '@/data/defaultContent';
import { createOrderId } from '@/utils/formatters';

// One context holds everything the app needs: language, cart, placed orders,
// menu items, editable site content, deals, gallery images and contact
// messages. Everything is saved in localStorage so it survives reloads.

const OrderContext = createContext(null);

// How long a new order may wait for staff to act on it (advance it out of the
// "new" status) before it turns overdue. Kept in one place so it is easy to tune.
export const NEW_ORDER_TIMEOUT_MS = 2 * 60 * 1000;

function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage can be unavailable (private mode); the app still works without saving
  }
}

// Deep-clone helper for resetting editable content to its defaults.
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// Default signature selection for the home page: up to six available dishes
// in menu order (the old automatic behaviour).
function defaultSignatureIds(list) {
  const available = list.filter((item) => !item.soldOut).slice(0, 6);
  const source = available.length > 0 ? available : list.slice(0, 6);
  return source.map((item) => item.id);
}

// Keep only known dish ids, once each, in their saved order.
function sanitizeSignatureIds(ids, list) {
  const known = new Set(list.map((item) => item.id));
  const seen = new Set();
  return ids.filter((id) => {
    if (typeof id !== 'string' || !known.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// Merge saved content over the defaults so new default fields (or whole new
// sections) always appear, while arrays from saved data replace defaults.
function mergeContent(base, saved) {
  // Missing values fall back to the default; saved text / numbers / booleans
  // (including empty strings) always win over the default.
  if (saved === undefined || saved === null) return base;
  if (typeof saved !== 'object') return saved;
  if (Array.isArray(saved)) return saved;
  if (base === null || typeof base !== 'object' || Array.isArray(base)) return saved;
  const result = { ...base };
  for (const key of Object.keys(saved)) {
    result[key] = key in base ? mergeContent(base[key], saved[key]) : saved[key];
  }
  return result;
}

// A few sample orders so the dashboard is not empty on first visit.
function sampleOrders() {
  return [
    {
      id: 'NH-SAMPLE-01',
      customerName: 'Liisa M.',
      phone: '040 123 4567',
      method: 'pickup',
      note: '',
      items: [{ id: 'm1', name: 'Hearth-Grilled Salmon', price: 26, qty: 2 }],
      total: 52,
      status: 'new',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'NH-SAMPLE-02',
      customerName: 'Joni P.',
      phone: '050 987 6543',
      method: 'delivery',
      address: 'Mannerheimintie 5, Helsinki',
      note: 'Ring the bell twice',
      items: [
        { id: 's2', name: 'Forest Mushroom Soup', price: 9.5, qty: 1 },
        { id: 'm6', name: 'Reindeer & Lingonberry', price: 36, qty: 1 },
      ],
      total: 45.5,
      status: 'preparing',
      createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    },
    {
      id: 'NH-SAMPLE-03',
      customerName: 'Emma T.',
      phone: '044 555 1234',
      method: 'pickup',
      note: '',
      items: [{ id: 'd1', name: 'Cloudberry Panna Cotta', price: 10, qty: 3 }],
      total: 30,
      status: 'completed',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

// Sample contact messages so every inbox category has an example on first visit.
function sampleMessages() {
  const ago = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  return [
    {
      id: 'MSG-SAMPLE-01',
      category: 'feedback',
      topicId: 'experience',
      topic: 'Dining Experience',
      name: 'Aino K.',
      email: 'aino.k@example.com',
      phone: '040 123 4567',
      message:
        'We celebrated our anniversary in the Helsinki dining room. The hearth-grilled salmon and cloudberry panna cotta were unforgettable — thank you for a wonderful evening.',
      status: 'new',
      createdAt: ago(3),
      lang: 'en',
    },
    {
      id: 'MSG-SAMPLE-02',
      category: 'service',
      topicId: 'service',
      topic: 'Catering & Events',
      name: 'Mikko L.',
      email: 'mikko.l@example.com',
      phone: '050 987 6543',
      message:
        'We are planning a 40-guest wedding dinner on 15 August in Espoo. We would like a seasonal buffet, a vegetarian main course and a berry dessert. Could you send us a menu proposal?',
      status: 'new',
      createdAt: ago(9),
      lang: 'en',
    },
    {
      id: 'MSG-SAMPLE-03',
      category: 'help',
      topicId: 'help',
      topic: 'Order Help',
      name: 'Sara P.',
      email: 'sara.p@example.com',
      phone: '044 555 1234',
      message:
        'I placed a pickup order this afternoon but did not receive a confirmation. Could you check that it went through? Order name: Sara P.',
      status: 'handled',
      createdAt: ago(26),
      lang: 'en',
    },
  ];
}

export function OrderProvider({ children }) {
  // Which language the interface uses: 'en' or 'fi'
  const [lang, setLang] = useState(() => load('nh-lang', 'en'));

  // The cart: [{ id, name, price, qty }]
  const [cart, setCart] = useState(() => load('nh-cart', []));

  // Orders placed through the order page + the samples
  const [orders, setOrders] = useState(() => load('nh-orders', sampleOrders()));

  // Hidden response timer for new orders. Every order still in the "new"
  // status has until createdAt + NEW_ORDER_TIMEOUT_MS to be acted on; after
  // that it counts as overdue (red border + alert popup). Nothing counts down
  // on screen: one timer sleeps until the next deadline and then refreshes the
  // clock so the overdue state flips. Overdue is derived from createdAt, so it
  // also survives reloads and orders that arrived while the panel was closed.
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    const now = Date.now();
    const deadlines = orders
      .filter((order) => order.status === 'new')
      .map((order) => Date.parse(order.createdAt))
      .filter((created) => Number.isFinite(created))
      .map((created) => created + NEW_ORDER_TIMEOUT_MS);

    // Orders whose window already ran out (e.g. while the admin panel was
    // closed) become overdue immediately.
    if (deadlines.some((deadline) => deadline <= now && deadline > clock)) {
      setClock(now);
    }

    const upcoming = deadlines.filter((deadline) => deadline > now).sort((a, b) => a - b);
    if (upcoming.length === 0) return undefined;
    const timer = setTimeout(() => setClock(Date.now()), upcoming[0] - now + 50);
    return () => clearTimeout(timer);
  }, [orders, clock]);

  const overdueOrderIds = orders
    .filter((order) => {
      if (order.status !== 'new') return false;
      const created = Date.parse(order.createdAt);
      return Number.isFinite(created) && clock >= created + NEW_ORDER_TIMEOUT_MS;
    })
    .map((order) => order.id);

  // Menu items with live availability and admin edits.
  // Saved dishes override the defaults by id, custom dishes are appended, and
  // default dishes that staff deleted stay deleted (tracked in nh-menu-removed).
  const [removedMenuIds, setRemovedMenuIds] = useState(() => {
    const saved = load('nh-menu-removed', []);
    return Array.isArray(saved) ? saved : [];
  });

  const [items, setItems] = useState(() => {
    const saved = load('nh-menu', null);
    const removed = new Set(removedMenuIds);
    if (!Array.isArray(saved)) {
      return menuItems.filter((item) => !removed.has(item.id)).map((item) => ({ ...item }));
    }
    const savedById = new Map(saved.map((item) => [item.id, item]));
    const merged = menuItems
      .filter((item) => !removed.has(item.id))
      .map((item) => {
        const savedItem = savedById.get(item.id);
        return savedItem ? { ...item, ...savedItem, id: item.id } : { ...item };
      });
    const custom = saved.filter((item) => !menuItems.some((d) => d.id === item.id));
    return [...merged, ...custom];
  });

  // Signature dishes featured on the home page: an ordered list of dish ids.
  // Defaults to the first six available dishes. An empty saved list is kept
  // as-is, so removing every signature dish stays empty until staff add more.
  const [signatureIds, setSignatureIds] = useState(() => {
    const saved = load('nh-signature', null);
    if (Array.isArray(saved)) return sanitizeSignatureIds(saved, items);
    return defaultSignatureIds(items);
  });

  // Menu categories (managed in Admin -> Categories). Saved entries are
  // merged over the defaults so categories saved before a field existed work.
  const [categories, setCategories] = useState(() => {
    const saved = load('nh-categories', null);
    if (!Array.isArray(saved) || saved.length === 0) return clone(DEFAULT_CATEGORIES);
    return saved.map((entry) => {
      const base = DEFAULT_CATEGORIES.find((cat) => cat.id === entry.id) || {};
      return {
        ...base,
        ...entry,
        aliases: Array.isArray(entry.aliases) ? entry.aliases : base.aliases || [],
      };
    });
  });

  // Editable site content: buffet, catering, locations, contact, deals & gallery headings.
  const [content, setContent] = useState(() =>
    mergeContent(clone(defaultContent), load('nh-content', {}))
  );

  // Special deals for the week.
  const [deals, setDeals] = useState(() => {
    const saved = load('nh-deals', null);
    return Array.isArray(saved) ? saved : defaultDeals;
  });

  // Gallery images.
  const [galleryImages, setGalleryImages] = useState(() => {
    const saved = load('nh-gallery', null);
    return Array.isArray(saved) ? saved : defaultGallery;
  });

  // Contact form messages (feedback, service enquiries, help requests).
  const [messages, setMessages] = useState(() => {
    const saved = load('nh-messages', null);
    return Array.isArray(saved) ? saved : sampleMessages();
  });

  // Save to localStorage whenever something changes
  useEffect(() => save('nh-lang', lang), [lang]);
  useEffect(() => save('nh-cart', cart), [cart]);
  useEffect(() => save('nh-orders', orders), [orders]);
  useEffect(() => save('nh-menu', items), [items]);
  useEffect(() => save('nh-menu-removed', removedMenuIds), [removedMenuIds]);
  useEffect(() => save('nh-signature', signatureIds), [signatureIds]);
  useEffect(() => save('nh-categories', categories), [categories]);
  useEffect(() => save('nh-content', content), [content]);
  useEffect(() => save('nh-deals', deals), [deals]);
  useEffect(() => save('nh-gallery', galleryImages), [galleryImages]);
  useEffect(() => save('nh-messages', messages), [messages]);

  // Keep shared lists in sync across browser tabs. This is what lets
  // the admin panel hear a new order or contact message placed in another tab
  // (the storage event only fires in tabs other than the one that wrote), and
  // lets an open public page pick up menu / signature edits straight away.
  useEffect(() => {
    function onStorage(event) {
      if (!event.newValue) return;
      try {
        const next = JSON.parse(event.newValue);
        if (!Array.isArray(next)) return;
        if (event.key === 'nh-orders') setOrders(next);
        else if (event.key === 'nh-messages') setMessages(next);
        else if (event.key === 'nh-menu') setItems(next);
        else if (event.key === 'nh-signature') setSignatureIds(next);
        else if (event.key === 'nh-categories') setCategories(next);
      } catch {
        // Ignore malformed values written by another tab.
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // --- Cart actions ---

  function addToOrder(item) {
    if (item.soldOut) return; // a sold out item can never be added
    setCart((prev) => {
      const found = prev.find((line) => line.id === item.id);
      if (found) {
        return prev.map((line) =>
          line.id === item.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          nameFi: item.nameFi || item.name,
          price: item.price,
          qty: 1,
        },
      ];
    });
  }

  function changeQty(id, delta) {
    setCart((prev) =>
      prev
        .map((line) => (line.id === id ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((line) => line.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);

  // --- Placing orders ---

  function placeOrder(details) {
    const order = {
      id: createOrderId('NH'),
      ...details,
      items: cart,
      total: cartTotal,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [order, ...prev]);
    clearCart();
    return order;
  }

  // --- Dashboard: order status ---

  const NEXT_STATUS = { new: 'preparing', preparing: 'ready', ready: 'completed' };

  function advanceOrder(orderId) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: NEXT_STATUS[o.status] || o.status } : o
      )
    );
  }

  function setOrderStatus(orderId, status) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  }

  // --- Dashboard: menu ---

  function toggleSoldOut(itemId) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, soldOut: !item.soldOut } : item
      )
    );
  }

  function addMenuItem(newItem) {
    setItems((prev) => [...prev, newItem]);
  }

  function updateMenuItem(itemId, patch) {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
    );
  }

  function deleteMenuItem(itemId) {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    setSignatureIds((prev) => prev.filter((id) => id !== itemId));
    setCart((prev) => prev.filter((line) => line.id !== itemId));
    // Remember deleted default dishes so they do not reappear on reload.
    if (menuItems.some((item) => item.id === itemId)) {
      setRemovedMenuIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
    }
  }

  // --- Dashboard: signature dishes ---

  // Ordered dishes featured in the Signature Dishes section on the home page.
  const signatureItems = signatureIds
    .map((id) => items.find((item) => item.id === id))
    .filter(Boolean);

  function addSignatureDish(itemId) {
    setSignatureIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
  }

  function removeSignatureDish(itemId) {
    setSignatureIds((prev) => prev.filter((id) => id !== itemId));
  }

  function moveSignatureDish(itemId, delta) {
    setSignatureIds((prev) => {
      const index = prev.indexOf(itemId);
      const target = index + delta;
      if (index < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function restoreSignature() {
    setSignatureIds(defaultSignatureIds(items));
  }

  // --- Dashboard: categories ---

  // Replaces the whole category list and keeps dishes in sync: renamed
  // categories carry their dishes along, and dishes that belong to a removed
  // category are removed too (including any lines in the cart).
  function replaceCategories(next) {
    const renames = new Map();
    categories.forEach((oldCat) => {
      const updated = next.find((cat) => cat.id === oldCat.id);
      if (updated && updated.name !== oldCat.name) renames.set(oldCat.name, updated.name);
    });
    const validNames = new Set(next.map((cat) => cat.name));
    const removedIds = new Set();
    const nextItems = items
      .map((item) => {
        if (validNames.has(item.category)) return item;
        const renamed = renames.get(item.category);
        if (renamed && validNames.has(renamed)) return { ...item, category: renamed };
        removedIds.add(item.id);
        return item;
      })
      .filter((item) => !removedIds.has(item.id));

    setCategories(next);
    setItems(nextItems);
    if (removedIds.size > 0) {
      setSignatureIds((prev) => prev.filter((id) => !removedIds.has(id)));
      setCart((prev) => prev.filter((line) => !removedIds.has(line.id)));
    }
  }

  // Restores the default categories and returns them. Dishes follow their
  // category's id, so renamed categories move back to the default names.
  function resetCategories() {
    const fresh = clone(DEFAULT_CATEGORIES);
    replaceCategories(fresh);
    return fresh;
  }

  // --- Dashboard: editable site content ---

  // Restores one section (or everything) to the defaults and returns the fresh
  // section, so the admin panel can refresh its draft state from the result.
  function resetContent(section) {
    if (!section) {
      const fresh = clone(defaultContent);
      setContent(fresh);
      return fresh;
    }
    const fresh = clone(defaultContent[section]);
    setContent((prev) => ({ ...prev, [section]: clone(fresh) }));
    return fresh;
  }

  // --- Dashboard: special deals ---

  function saveDeal(deal) {
    setDeals((prev) =>
      prev.some((entry) => entry.id === deal.id)
        ? prev.map((entry) => (entry.id === deal.id ? deal : entry))
        : [...prev, deal]
    );
  }

  function deleteDeal(dealId) {
    setDeals((prev) => prev.filter((entry) => entry.id !== dealId));
  }

  // Raw setters used by the admin draft editors to save a whole list at once.
  function replaceDeals(next) {
    setDeals(next);
  }

  // --- Dashboard: gallery ---

  function saveGalleryImage(image) {
    setGalleryImages((prev) =>
      prev.some((entry) => entry.id === image.id)
        ? prev.map((entry) => (entry.id === image.id ? image : entry))
        : [...prev, image]
    );
  }

  function deleteGalleryImage(imageId) {
    setGalleryImages((prev) => prev.filter((entry) => entry.id !== imageId));
  }

  function replaceGalleryImages(next) {
    setGalleryImages(next);
  }

  // --- Contact form messages ---

  function addMessage(entry) {
    const message = {
      id: createOrderId('MSG'),
      ...entry,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [message, ...prev]);
    return message;
  }

  function setMessageStatus(messageId, status) {
    setMessages((prev) =>
      prev.map((entry) => (entry.id === messageId ? { ...entry, status } : entry))
    );
  }

  function deleteMessage(messageId) {
    setMessages((prev) => prev.filter((entry) => entry.id !== messageId));
  }

  return (
    <OrderContext.Provider
      value={{
        lang,
        setLang,
        cart,
        cartCount,
        cartTotal,
        addToOrder,
        changeQty,
        removeFromCart,
        clearCart,
        placeOrder,
        orders,
        advanceOrder,
        setOrderStatus,
        overdueOrderIds,
        items,
        toggleSoldOut,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        signatureIds,
        signatureItems,
        addSignatureDish,
        removeSignatureDish,
        moveSignatureDish,
        restoreSignature,
        categories,
        replaceCategories,
        resetCategories,
        content,
        setContent,
        resetContent,
        deals,
        saveDeal,
        deleteDeal,
        replaceDeals,
        galleryImages,
        saveGalleryImage,
        deleteGalleryImage,
        replaceGalleryImages,
        messages,
        addMessage,
        setMessageStatus,
        deleteMessage,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  return useContext(OrderContext);
}
