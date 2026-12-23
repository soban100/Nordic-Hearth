import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  UtensilsCrossed,
  Star,
  StarOff,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  ChevronDown,
} from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { categoryLabel } from '@/data/categories';
import { DietBadge } from '@/components/home/SignatureDishes';
import { formatPrice } from '@/utils/formatters';
import {
  SectionHead,
  Field,
  Select,
  ImageField,
  Modal,
  ModalActions,
  IconButton,
  uid,
} from '@/components/admin/ui';

const DIETS = ['Vegan', 'Gluten-Free', 'Lactose-Free', 'Vegetarian'];
const DEFAULT_IMG =
  'https://images.pexels.com/photos/8194817/pexels-photo-8194817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const emptyDish = (category) => ({
  id: '',
  name: '',
  nameFi: '',
  category: category || '',
  desc: '',
  descFi: '',
  price: '',
  diet: [],
  img: '',
  alt: '',
  soldOut: false,
  signature: false,
});

// Menu manager: dishes can be added, edited, deleted and flipped between
// Available and Sold Out. Changes go straight into OrderContext, so the
// public Menu / Order pages update immediately.
//
// The page has two tabs:
//   All Dishes        every dish, with an "Add to Signature" toggle on each card
//   Signature Dishes  the ordered line-up shown on the home page: add dishes
//                     from the menu, reorder, edit, remove or restore defaults

export default function MenuSection() {
  const {
    lang,
    items,
    categories,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleSoldOut,
    signatureIds,
    signatureItems,
    addSignatureDish,
    removeSignatureDish,
    moveSignatureDish,
    restoreSignature,
  } = useOrders();
  const t = copy[lang];
  const a = t.admin.menu;

  const [view, setView] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [catOpen, setCatOpen] = useState(false);
  const [catActive, setCatActive] = useState(0);
  // Where the mobile list opens and how tall it may grow so it stays on screen.
  const [catDrop, setCatDrop] = useState({ placement: 'down', maxHeight: 352 });
  const catRef = useRef(null);
  const catBtnRef = useRef(null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  // Category labels come from the managed list (Admin -> Categories).
  const catLabel = (cat) => {
    const entry = categories.find((c) => c.name === cat);
    return entry ? categoryLabel(entry, lang) : cat;
  };

  // Dish name / description in the current interface language.
  const dishName = (item) => (lang === 'fi' ? item.nameFi || item.name : item.name);
  const dishDesc = (item) => (lang === 'fi' ? item.descFi || item.desc : item.desc);

  // If the selected filter was renamed or removed, fall back to "All".
  const activeFilter =
    catFilter === 'all' || categories.some((c) => c.name === catFilter) ? catFilter : 'all';

  const dietLabels = {
    Vegan: t.order.vegan,
    'Gluten-Free': t.order.glutenFree,
    'Lactose-Free': t.order.lactoseFree,
    Vegetarian: t.order.vegetarian,
  };

  const query = search.trim().toLowerCase();
  const visible = items.filter((item) => {
    const inCategory = activeFilter === 'all' || item.category === activeFilter;
    const inSearch =
      !query ||
      [item.name, item.nameFi, item.desc, item.descFi, item.category]
        .filter(Boolean)
        .some((text) => String(text).toLowerCase().includes(query));
    return inCategory && inSearch;
  });

  const inSignature = (id) => signatureIds.includes(id);

  // Category filter choices with live dish counts (pills on desktop/tablet,
  // a dropdown on mobile where the pills would wrap over several rows).
  const filterOptions = [
    { value: 'all', label: a.allCategories, count: items.length },
    ...categories.map((c) => ({
      value: c.name,
      label: catLabel(c.name),
      count: items.filter((item) => item.category === c.name).length,
    })),
  ];

  // Mobile category dropdown state. A custom listbox is used instead of a
  // native <select> so the open list matches the black & gold theme.
  const activeOptionIndex = Math.max(
    0,
    filterOptions.findIndex((opt) => opt.value === activeFilter),
  );
  const activeOption = filterOptions[activeOptionIndex] || filterOptions[0];
  const safeCatActive = Math.min(catActive, filterOptions.length - 1);

  function openCatMenu(index = activeOptionIndex) {
    const trigger = catBtnRef.current;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      // Opening upwards must stop below the sticky admin top bar (64px) with
      // a little breathing room, not slide over it.
      const spaceAbove = rect.top - 64 - 12 - 12;
      const placement =
        spaceBelow >= 300 || spaceBelow >= spaceAbove ? 'down' : 'up';
      const space = placement === 'down' ? spaceBelow : spaceAbove;
      setCatDrop({ placement, maxHeight: Math.max(160, Math.min(352, Math.floor(space))) });
    }
    setCatActive(index);
    setCatOpen(true);
  }

  function closeCatMenu(refocus = false) {
    setCatOpen(false);
    if (refocus) catBtnRef.current?.focus();
  }

  function chooseCategory(value) {
    setCatFilter(value);
    setCatOpen(false);
    catBtnRef.current?.focus();
  }

  function onCatKeyDown(event) {
    const last = filterOptions.length - 1;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!catOpen) openCatMenu();
      else setCatActive((i) => Math.min(last, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!catOpen) openCatMenu();
      else setCatActive((i) => Math.max(0, i - 1));
    } else if (event.key === 'Home' && catOpen) {
      event.preventDefault();
      setCatActive(0);
    } else if (event.key === 'End' && catOpen) {
      event.preventDefault();
      setCatActive(last);
    } else if ((event.key === 'Enter' || event.key === ' ') && catOpen) {
      // While open, Enter/Space picks the highlighted option; when closed the
      // button's own click handler opens the list.
      event.preventDefault();
      const opt = filterOptions[safeCatActive];
      if (opt) chooseCategory(opt.value);
    } else if (event.key === 'Escape' && catOpen) {
      event.preventDefault();
      closeCatMenu();
    } else if (event.key === 'Tab' && catOpen) {
      setCatOpen(false);
    }
  }

  // Close the mobile category list on an outside tap or when leaving the tab.
  useEffect(() => {
    if (!catOpen) return undefined;
    function onDocPointerDown(event) {
      if (catRef.current && !catRef.current.contains(event.target)) setCatOpen(false);
    }
    document.addEventListener('mousedown', onDocPointerDown);
    document.addEventListener('touchstart', onDocPointerDown);
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown);
      document.removeEventListener('touchstart', onDocPointerDown);
    };
  }, [catOpen]);

  useEffect(() => {
    setCatOpen(false);
  }, [view]);

  // Dishes that are not signature dishes yet – offered in the picker dialog.
  const pickerDishes = items.filter((item) => !inSignature(item.id));
  const pickerQuery = pickerSearch.trim().toLowerCase();
  const pickerVisible = pickerDishes.filter(
    (item) =>
      !pickerQuery ||
      [item.name, item.nameFi, item.category]
        .filter(Boolean)
        .some((text) => String(text).toLowerCase().includes(pickerQuery))
  );

  function openAdd() {
    setEditing(emptyDish(activeFilter === 'all' ? categories[0]?.name || '' : activeFilter));
    setIsNew(true);
  }

  function openEdit(item) {
    setEditing({
      ...item,
      price: String(item.price ?? ''),
      diet: item.diet || [],
      signature: inSignature(item.id),
    });
    setIsNew(false);
  }

  function closeForm() {
    setEditing(null);
  }

  function openPicker() {
    setPickerSearch('');
    setPickerOpen(true);
  }

  function closePicker() {
    setPickerOpen(false);
    setPickerSearch('');
  }

  function toggleDiet(label) {
    setEditing((prev) => ({
      ...prev,
      diet: prev.diet.includes(label)
        ? prev.diet.filter((d) => d !== label)
        : [...prev.diet, label],
    }));
  }

  const validDish =
    editing &&
    editing.name.trim() !== '' &&
    editing.price !== '' &&
    !Number.isNaN(Number(editing.price)) &&
    Number(editing.price) >= 0 &&
    categories.some((c) => c.name === editing.category);

  function saveDish(e) {
    e.preventDefault();
    if (!validDish) return;
    const payload = {
      name: editing.name.trim(),
      nameFi: editing.nameFi.trim() || editing.name.trim(),
      category: editing.category,
      desc: editing.desc.trim(),
      descFi: editing.descFi.trim() || editing.desc.trim(),
      price: Number(editing.price),
      diet: editing.diet,
      img: editing.img.trim() || DEFAULT_IMG,
      alt: editing.alt.trim() || editing.name.trim(),
      soldOut: !!editing.soldOut,
    };
    if (isNew) {
      const id = uid('dish');
      addMenuItem({ id, ...payload });
      if (editing.signature) addSignatureDish(id);
    } else {
      updateMenuItem(editing.id, payload);
      // Keep the dish's place in the line-up if it was already featured.
      if (editing.signature) addSignatureDish(editing.id);
      else removeSignatureDish(editing.id);
    }
    setEditing(null);
  }

  function restoreSignatureDefaults() {
    if (window.confirm(a.confirmRestoreSignature)) restoreSignature();
  }

  const tabCls = (active) =>
    `inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
      active
        ? 'bg-terracotta text-noir border-terracotta'
        : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
    }`;

  const tabCountCls = (active) =>
    `text-[11px] font-semibold rounded-full px-1.5 py-0.5 leading-none ${
      active ? 'bg-noir/15 text-noir' : 'bg-ink/5 text-slate-soft'
    }`;

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} />
          {a.addItem}
        </button>
      </SectionHead>

      {/* All dishes / Signature dishes */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label={a.title}>
        <button
          type="button"
          role="tab"
          id="menu-tab-all"
          aria-selected={view === 'all'}
          aria-controls="menu-panel-all"
          onClick={() => setView('all')}
          className={tabCls(view === 'all')}
        >
          <UtensilsCrossed size={15} />
          {a.allDishes}
          <span className={tabCountCls(view === 'all')}>{items.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          id="menu-tab-signature"
          aria-selected={view === 'signature'}
          aria-controls="menu-panel-signature"
          onClick={() => setView('signature')}
          className={tabCls(view === 'signature')}
        >
          <Star size={15} className={view === 'signature' ? 'fill-current' : 'text-terracotta'} />
          {a.signatureTab}
          <span className={tabCountCls(view === 'signature')}>{signatureIds.length}</span>
        </button>
      </div>

      {/* ---------------- All dishes ---------------- */}
      {view === 'all' && (
        <div role="tabpanel" id="menu-panel-all" aria-labelledby="menu-tab-all">
          {/* Filters */}
          <div className="mt-5 flex flex-col gap-3">
            {/* Mobile: themed category dropdown with dish counts */}
            <div ref={catRef} className="relative sm:hidden">
              <button
                ref={catBtnRef}
                type="button"
                id="menu-category-filter"
                data-category-select
                aria-haspopup="listbox"
                aria-expanded={catOpen}
                aria-controls="menu-category-menu"
                aria-activedescendant={catOpen ? `menu-category-option-${safeCatActive}` : undefined}
                aria-label={`${a.categoryFilter}: ${activeOption.label} (${activeOption.count})`}
                onClick={() => (catOpen ? closeCatMenu() : openCatMenu())}
                onKeyDown={onCatKeyDown}
                className={`w-full flex items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-terracotta/40 ${
                  catOpen
                    ? 'border-terracotta/60'
                    : 'border-terracotta/25 hover:border-terracotta/50'
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-soft">
                    {a.categoryFilter}
                  </span>
                  <span
                    data-category-value
                    className="mt-0.5 block truncate text-sm font-semibold text-cream"
                  >
                    {activeOption.label}
                  </span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <span
                    data-category-count
                    className={`min-w-7 h-7 px-2 rounded-full inline-flex items-center justify-center text-xs font-semibold transition-colors ${
                      catOpen ? 'bg-terracotta text-noir' : 'bg-terracotta/15 text-terracotta'
                    }`}
                  >
                    {activeOption.count}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`text-terracotta transition-transform duration-200 ${
                      catOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {catOpen && (
                <ul
                  id="menu-category-menu"
                  role="listbox"
                  aria-label={a.categoryFilter}
                  data-category-menu={catDrop.placement}
                  style={{ maxHeight: `${catDrop.maxHeight}px` }}
                  className={`admin-fade-in absolute left-0 right-0 z-30 overflow-y-auto rounded-2xl border border-terracotta/25 bg-noir/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-md [scrollbar-width:thin] [scrollbar-color:#3a3733_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-ink/15 ${
                    catDrop.placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
                  }`}
                >
                  {filterOptions.map((opt, index) => {
                    const selected = opt.value === activeFilter;
                    const highlighted = index === safeCatActive;
                    return (
                      <li
                        key={opt.value}
                        id={`menu-category-option-${index}`}
                        role="option"
                        aria-selected={selected}
                        data-category-option={opt.value}
                        onMouseEnter={() => setCatActive(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => chooseCategory(opt.value)}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                          highlighted ? 'bg-terracotta/15' : ''
                        } ${selected ? 'text-terracotta font-semibold' : 'text-cream'}`}
                      >
                        <span className="min-w-0 truncate">{opt.label}</span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span
                            data-category-option-count={opt.count}
                            className={`text-[11px] font-semibold rounded-full px-2 py-0.5 leading-none ${
                              selected
                                ? 'bg-terracotta/20 text-terracotta'
                                : 'bg-ink/5 text-slate-soft'
                            }`}
                          >
                            {opt.count}
                          </span>
                          <Check
                            size={15}
                            aria-hidden="true"
                            className={`text-terracotta ${selected ? 'opacity-100' : 'opacity-0'}`}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Tablet / desktop: filter pills */}
            <div data-category-pills className="hidden sm:flex flex-wrap items-center gap-2">
              {filterOptions.map((opt) => {
                const active = activeFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCatFilter(opt.value)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                      active
                        ? 'bg-terracotta text-noir border-terracotta'
                        : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
                    }`}
                  >
                    {opt.label}
                    <span
                      className={`text-[11px] font-semibold rounded-full px-1.5 py-0.5 leading-none ${
                        active ? 'bg-noir/15 text-noir' : 'bg-ink/5 text-slate-soft'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative max-w-sm">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-soft pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={a.search}
                aria-label={a.search}
                className="w-full rounded-full border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-slate-soft/60 focus:outline-none focus:border-terracotta/60 focus:ring-2 focus:ring-terracotta/40"
              />
            </div>
          </div>

          {/* Dish list */}
          {visible.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
              <UtensilsCrossed size={28} className="mx-auto" />
              <p className="mt-3 text-sm">{a.empty}</p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 xl:grid-cols-2">
              {visible.map((item) => {
                const primaryName = dishName(item);
                const secondaryName = lang === 'fi' ? item.name : item.nameFi;
                const desc = dishDesc(item);
                const featured = inSignature(item.id);
                return (
                  <article
                    key={item.id}
                    data-dish-id={item.id}
                    data-signature={featured ? 'true' : 'false'}
                    className={`rounded-2xl bg-white border p-4 flex flex-col sm:flex-row gap-4 ${
                      featured ? 'border-terracotta/40' : 'border-ink/10'
                    }`}
                  >
                    <img
                      src={item.img}
                      alt={item.alt || primaryName}
                      className={`w-full sm:w-24 h-40 sm:h-24 rounded-xl object-cover shrink-0 border border-ink/10 ${
                        item.soldOut ? 'grayscale opacity-60' : ''
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                          {catLabel(item.category)}
                        </span>
                        <span className="text-[11px] text-slate-soft font-mono">{item.id}</span>
                      </div>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold leading-snug">
                            {primaryName}
                          </h3>
                          {secondaryName && secondaryName !== primaryName && (
                            <p className="text-xs text-slate-soft">{secondaryName}</p>
                          )}
                        </div>
                        <span className="font-display text-lg font-semibold text-terracotta whitespace-nowrap">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      {desc && <p className="mt-1.5 text-sm text-slate-soft">{desc}</p>}
                      {(item.diet || []).length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {item.diet.map((d) => (
                            <DietBadge key={d} label={d} />
                          ))}
                        </div>
                      )}

                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!item.soldOut}
                          aria-label={`${primaryName}: ${
                            item.soldOut ? a.soldOut : a.available
                          }`}
                          onClick={() => toggleSoldOut(item.id)}
                          title={item.soldOut ? a.available : a.soldOut}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                            item.soldOut
                              ? 'bg-terracotta-pale text-terracotta-dark border-terracotta/30 hover:border-terracotta'
                              : 'bg-forest-pale text-forest-light border-forest-light/25 hover:border-forest-light'
                          }`}
                        >
                          {item.soldOut ? <X size={13} /> : <Check size={13} />}
                          {item.soldOut ? a.soldOut : a.available}
                        </button>
                        <button
                          type="button"
                          aria-pressed={featured}
                          aria-label={`${primaryName}: ${
                            featured ? a.removeFromSignature : a.addToSignature
                          }`}
                          onClick={() =>
                            featured
                              ? removeSignatureDish(item.id)
                              : addSignatureDish(item.id)
                          }
                          title={featured ? a.removeFromSignature : a.addToSignature}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                            featured
                              ? 'bg-terracotta-pale text-terracotta-dark border-terracotta/40 hover:border-terracotta'
                              : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/60 hover:text-terracotta-light'
                          }`}
                        >
                          <Star size={13} className={featured ? 'fill-current' : ''} />
                          {featured ? a.inSignature : a.addToSignature}
                        </button>
                        <span className="ml-auto flex items-center gap-1.5">
                          <IconButton label={a.editItem} onClick={() => openEdit(item)}>
                            <Pencil size={15} />
                          </IconButton>
                          <IconButton
                            label={t.admin.delete}
                            danger
                            onClick={() => {
                              if (window.confirm(t.admin.confirmDelete)) deleteMenuItem(item.id);
                            }}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---------------- Signature dishes ---------------- */}
      {view === 'signature' && (
        <div
          role="tabpanel"
          id="menu-panel-signature"
          aria-labelledby="menu-tab-signature"
          className="mt-5 space-y-4"
        >
          <div className="rounded-2xl border border-terracotta/20 bg-gradient-to-br from-terracotta/[0.08] via-white to-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <span className="w-10 h-10 rounded-full bg-terracotta text-noir flex items-center justify-center shrink-0">
                <Star size={18} className="fill-current" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold">{a.signatureTitle}</h2>
                <p className="mt-1 text-sm text-slate-soft leading-relaxed">{a.signatureHint}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={restoreSignatureDefaults}
                className="inline-flex items-center gap-1.5 border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
              >
                <RotateCcw size={14} />
                {a.restoreDefaults}
              </button>
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
              >
                <Plus size={16} />
                {a.pickerButton}
              </button>
            </div>
          </div>

          {signatureItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink/15 py-14 px-4 text-center text-slate-soft">
              <Star size={28} className="mx-auto" />
              <p className="mx-auto mt-3 max-w-md text-sm">{a.signatureEmpty}</p>
              <button
                type="button"
                onClick={openPicker}
                className="mt-5 inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
              >
                <Plus size={16} />
                {a.pickerButton}
              </button>
            </div>
          ) : (
            <ol className="space-y-3" aria-label={a.signatureTab}>
              {signatureItems.map((item, index) => {
                const name = dishName(item);
                const altName = lang === 'fi' ? item.name : item.nameFi;
                return (
                  <li
                    key={item.id}
                    data-signature-id={item.id}
                    className="rounded-2xl bg-white border border-ink/10 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                  >
                    <span className="hidden sm:flex w-7 h-7 rounded-full bg-terracotta-pale text-terracotta-dark text-xs font-bold items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <img
                      src={item.img}
                      alt={item.alt || name}
                      className={`w-full sm:w-16 h-32 sm:h-16 rounded-xl object-cover shrink-0 border border-ink/10 ${
                        item.soldOut ? 'grayscale opacity-60' : ''
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                          {catLabel(item.category)}
                        </span>
                        <span className="text-[11px] text-slate-soft font-mono">{item.id}</span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="font-display text-base sm:text-lg font-semibold leading-snug">
                          {name}
                        </h3>
                        {altName && altName !== name && (
                          <span className="text-xs text-slate-soft">{altName}</span>
                        )}
                        <span className="font-display text-base font-semibold text-terracotta whitespace-nowrap">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      {item.soldOut && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                          <X size={12} />
                          {a.soldOutNote}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <IconButton
                        label={a.moveUp}
                        onClick={() => moveSignatureDish(item.id, -1)}
                        disabled={index === 0}
                      >
                        <ArrowUp size={15} />
                      </IconButton>
                      <IconButton
                        label={a.moveDown}
                        onClick={() => moveSignatureDish(item.id, 1)}
                        disabled={index === signatureItems.length - 1}
                      >
                        <ArrowDown size={15} />
                      </IconButton>
                      <IconButton label={a.editItem} onClick={() => openEdit(item)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={a.removeFromSignature}
                        onClick={() => removeSignatureDish(item.id)}
                      >
                        <StarOff size={15} />
                      </IconButton>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}

      {/* Add dishes to signature picker */}
      {pickerOpen && (
        <Modal title={a.pickerTitle} onClose={closePicker} t={t} wide>
          <p className="text-sm text-slate-soft">{a.pickerHint}</p>

          {pickerDishes.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-12 text-center text-slate-soft">
              <Check size={26} className="mx-auto text-forest-light" />
              <p className="mt-3 text-sm">{a.pickerEmpty}</p>
            </div>
          ) : (
            <>
              <div className="relative mt-4">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-soft pointer-events-none"
                />
                <input
                  type="search"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={a.search}
                  aria-label={a.search}
                  className="w-full rounded-full border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-slate-soft/60 focus:outline-none focus:border-terracotta/60 focus:ring-2 focus:ring-terracotta/40"
                />
              </div>

              {pickerVisible.length === 0 ? (
                <p className="mt-8 text-center text-sm text-slate-soft">{a.pickerNoMatches}</p>
              ) : (
                <ul className="mt-4 max-h-[46vh] space-y-2 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#3a3733_transparent]">
                  {pickerVisible.map((item) => (
                    <li
                      key={item.id}
                      data-picker-dish={item.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-ink/10 bg-white p-3"
                    >
                      <img
                        src={item.img}
                        alt=""
                        className="w-full sm:w-14 h-28 sm:h-14 rounded-lg object-cover shrink-0 border border-ink/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-semibold leading-snug">
                          {dishName(item)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-soft">
                          {catLabel(item.category)} · {formatPrice(item.price)}
                        </p>
                        {item.soldOut && (
                          <p className="mt-1 text-xs font-medium text-amber-300">{a.soldOut}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addSignatureDish(item.id)}
                        className="inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-4 py-2.5 rounded-full transition-colors shrink-0"
                      >
                        <Plus size={15} />
                        {a.addToSignature}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={closePicker}
              className="border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              {t.admin.close}
            </button>
          </div>
        </Modal>
      )}

      {/* Add / Edit dialog */}
      {editing && (
        <Modal
          title={isNew ? a.newItem : a.editItem}
          onClose={closeForm}
          t={t}
          wide
        >
          <form onSubmit={saveDish} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.name}
                value={editing.name}
                onChange={(v) => setEditing((p) => ({ ...p, name: v }))}
                required
              />
              <Field
                label={a.nameFi}
                value={editing.nameFi}
                onChange={(v) => setEditing((p) => ({ ...p, nameFi: v }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={a.category}
                value={editing.category}
                onChange={(v) => setEditing((p) => ({ ...p, category: v }))}
                options={categories.map((c) => ({
                  value: c.name,
                  label: categoryLabel(c, lang),
                }))}
              />
              <Field
                label={a.price}
                type="number"
                min="0"
                step="0.01"
                value={editing.price}
                onChange={(v) => setEditing((p) => ({ ...p, price: v }))}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.desc}
                rows={3}
                value={editing.desc}
                onChange={(v) => setEditing((p) => ({ ...p, desc: v }))}
              />
              <Field
                label={a.descFi}
                rows={3}
                value={editing.descFi}
                onChange={(v) => setEditing((p) => ({ ...p, descFi: v }))}
              />
            </div>

            <div>
              <span className="text-sm font-medium text-cream">{a.diet}</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {DIETS.map((label) => {
                  const active = editing.diet.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleDiet(label)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-forest text-cream border-forest'
                          : 'bg-noir text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
                      }`}
                    >
                      {dietLabels[label] || label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-noir p-4 cursor-pointer hover:border-terracotta/40 transition-colors">
              <input
                type="checkbox"
                checked={!!editing.signature}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, signature: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-terracotta"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-cream">
                  <Star
                    size={14}
                    className={`text-terracotta ${editing.signature ? 'fill-current' : ''}`}
                  />
                  {a.signatureField}
                </span>
                <span className="mt-0.5 block text-xs text-slate-soft">
                  {a.signatureFieldHint}
                </span>
              </span>
            </label>

            <ImageField
              t={t}
              url={editing.img}
              onUrlChange={(v) => setEditing((p) => ({ ...p, img: v }))}
              alt={editing.alt}
              onAltChange={(v) => setEditing((p) => ({ ...p, alt: v }))}
              altLabel={a.alt}
            />

            <ModalActions
              t={t}
              onCancel={closeForm}
              submitLabel={isNew ? a.addItem : t.admin.save}
              disabled={!validDish}
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
