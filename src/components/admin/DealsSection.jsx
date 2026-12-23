import { useState } from 'react';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { DAYS, deals as defaultDeals } from '@/data/deals';
import {
  SectionHead,
  Field,
  ImageField,
  LangTabs,
  SaveBar,
  Panel,
  GroupTitle,
  Modal,
  ModalActions,
  IconButton,
  clone,
  uid,
} from '@/components/admin/ui';
import { formatPrice } from '@/utils/formatters';

const DEFAULT_IMG =
  'https://images.pexels.com/photos/34307855/pexels-photo-34307855.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const emptyDeal = () => ({
  id: '',
  days: [],
  name: '',
  nameFi: '',
  desc: '',
  descFi: '',
  price: '',
  oldPrice: '',
  img: '',
  alt: '',
});

// Special Deals editor: the page heading (EN/FI) and the weekly deals list.
// Everything is edited as one draft and saved together; saved deals appear
// immediately on /deals and in the Home offers section's "View All Deals" link.

export default function DealsSection() {
  const { lang, content, setContent, resetContent, deals, replaceDeals } = useOrders();
  const t = copy[lang];
  const a = t.admin.deals;

  const [editLang, setEditLang] = useState(lang);
  const [draft, setDraft] = useState(() => ({
    heading: clone(content.deals),
    items: clone(deals),
  }));
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);

  const dirty =
    JSON.stringify(draft) !== JSON.stringify({ heading: content.deals, items: deals });

  function update(updater) {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setSaved(false);
  }

  function save() {
    setContent((prev) => ({ ...prev, deals: clone(draft.heading) }));
    replaceDeals(clone(draft.items));
    setSaved(true);
  }

  function restore() {
    if (!window.confirm(t.admin.confirmRestore)) return;
    const freshHeading = resetContent('deals');
    replaceDeals(clone(defaultDeals));
    setDraft({ heading: clone(freshHeading), items: clone(defaultDeals) });
    setSaved(false);
  }

  // --- Page heading (current editing language) ---
  const head = draft.heading[editLang] || draft.heading.en || {};
  const setHead = (field, value) =>
    update((prev) => ({
      ...prev,
      heading: { ...prev.heading, [editLang]: { ...prev.heading[editLang], [field]: value } },
    }));

  // --- Deal dialog ---
  function openAdd() {
    setEditing(emptyDeal());
    setIsNew(true);
  }

  function openEdit(deal) {
    setEditing({
      ...deal,
      days: deal.days || [],
      price: String(deal.price ?? ''),
      oldPrice: deal.oldPrice === undefined || deal.oldPrice === null ? '' : String(deal.oldPrice),
      desc: deal.desc || '',
      descFi: deal.descFi || '',
      img: deal.img || '',
      alt: deal.alt || '',
    });
    setIsNew(false);
  }

  function toggleDay(key) {
    setEditing((prev) => ({
      ...prev,
      days: prev.days.includes(key) ? prev.days.filter((d) => d !== key) : [...prev.days, key],
    }));
  }

  const priceNum = editing ? parseFloat(String(editing.price).replace(',', '.')) : NaN;
  const oldPriceNum =
    editing && editing.oldPrice !== ''
      ? parseFloat(String(editing.oldPrice).replace(',', '.'))
      : 0;
  const validDeal =
    editing &&
    editing.name.trim() !== '' &&
    !Number.isNaN(priceNum) &&
    priceNum >= 0 &&
    editing.days.length > 0;

  function saveDeal(e) {
    e.preventDefault();
    if (!validDeal) return;
    const payload = {
      id: editing.id || uid('deal'),
      days: DAYS.map((d) => d.key).filter((key) => editing.days.includes(key)),
      name: editing.name.trim(),
      nameFi: editing.nameFi.trim() || editing.name.trim(),
      desc: editing.desc.trim(),
      descFi: editing.descFi.trim() || editing.desc.trim(),
      price: priceNum,
      oldPrice: Number.isNaN(oldPriceNum) || oldPriceNum < 0 ? 0 : oldPriceNum,
      img: editing.img.trim() || DEFAULT_IMG,
      alt: editing.alt.trim() || editing.name.trim(),
    };
    update((prev) => ({
      ...prev,
      items: isNew
        ? [...prev.items, payload]
        : prev.items.map((entry) => (entry.id === payload.id ? payload : entry)),
    }));
    setEditing(null);
  }

  const dayLabel = (day) => (lang === 'fi' ? day.fi : day.en);

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <LangTabs lang={editLang} setLang={setEditLang} t={t} />
      </SectionHead>

      {/* Page heading */}
      <Panel className="mt-6">
        <GroupTitle>{a.pageHeading}</GroupTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label={a.fields.title}
            value={head.title}
            onChange={(v) => setHead('title', v)}
          />
          <Field
            label={a.fields.tagline}
            value={head.tagline}
            onChange={(v) => setHead('tagline', v)}
          />
        </div>
      </Panel>

      {/* Deals list */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <Tag size={18} className="text-terracotta" />
          {t.admin.sections.deals}
          <span className="text-sm font-body font-normal text-slate-soft">
            ({draft.items.length})
          </span>
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} />
          {a.addDeal}
        </button>
      </div>

      {draft.items.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
          <Tag size={28} className="mx-auto" />
          <p className="mt-3 text-sm">{a.empty}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          {draft.items.map((deal) => {
            const name = lang === 'fi' ? deal.nameFi || deal.name : deal.name;
            const desc = lang === 'fi' ? deal.descFi || deal.desc : deal.desc;
            const hasDiscount = Number(deal.oldPrice) > Number(deal.price);
            return (
              <article
                key={deal.id}
                className="rounded-2xl bg-white border border-ink/10 p-4 flex flex-col sm:flex-row gap-4"
              >
                <img
                  src={deal.img}
                  alt={deal.alt || name}
                  className="w-full sm:w-28 h-40 sm:h-28 rounded-xl object-cover shrink-0 border border-ink/10"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold leading-snug">{name}</h3>
                    <span className="text-right whitespace-nowrap">
                      <span className="font-display text-lg font-semibold text-terracotta block leading-tight">
                        {formatPrice(deal.price)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-slate-soft line-through">
                          {formatPrice(deal.oldPrice)}
                        </span>
                      )}
                    </span>
                  </div>
                  {desc && <p className="mt-1.5 text-sm text-slate-soft">{desc}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {(deal.days || []).map((key) => {
                      const day = DAYS.find((d) => d.key === key);
                      if (!day) return null;
                      return (
                        <span
                          key={key}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-terracotta-pale text-terracotta-dark border border-terracotta/25"
                        >
                          {dayLabel(day)}
                        </span>
                      );
                    })}
                    <span className="ml-auto flex items-center gap-1.5">
                      <IconButton label={a.editDeal} onClick={() => openEdit(deal)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={t.admin.delete}
                        danger
                        onClick={() => {
                          if (!window.confirm(t.admin.confirmDelete)) return;
                          update((prev) => ({
                            ...prev,
                            items: prev.items.filter((entry) => entry.id !== deal.id),
                          }));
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

      <SaveBar dirty={dirty} saved={saved} onSave={save} onRestore={restore} t={t} />

      {/* Add / Edit dialog */}
      {editing && (
        <Modal title={isNew ? a.newDeal : a.editDeal} onClose={() => setEditing(null)} t={t} wide>
          <form onSubmit={saveDeal} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.name}
                value={editing.name}
                onChange={(v) => setEditing((p) => ({ ...p, name: v }))}
                required
              />
              <Field
                label={a.fields.nameFi}
                value={editing.nameFi}
                onChange={(v) => setEditing((p) => ({ ...p, nameFi: v }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.desc}
                rows={3}
                value={editing.desc}
                onChange={(v) => setEditing((p) => ({ ...p, desc: v }))}
              />
              <Field
                label={a.fields.descFi}
                rows={3}
                value={editing.descFi}
                onChange={(v) => setEditing((p) => ({ ...p, descFi: v }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.price}
                type="number"
                min="0"
                step="0.01"
                value={editing.price}
                onChange={(v) => setEditing((p) => ({ ...p, price: v }))}
                required
              />
              <Field
                label={a.fields.oldPrice}
                type="number"
                min="0"
                step="0.01"
                value={editing.oldPrice}
                onChange={(v) => setEditing((p) => ({ ...p, oldPrice: v }))}
              />
            </div>

            <div>
              <span className="text-sm font-medium text-cream">{a.fields.days}</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const active = editing.days.includes(day.key);
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => toggleDay(day.key)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-terracotta text-noir border-terracotta'
                          : 'bg-noir text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
                      }`}
                    >
                      {dayLabel(day)}
                    </button>
                  );
                })}
              </div>
            </div>

            <ImageField
              t={t}
              url={editing.img}
              onUrlChange={(v) => setEditing((p) => ({ ...p, img: v }))}
              alt={editing.alt}
              onAltChange={(v) => setEditing((p) => ({ ...p, alt: v }))}
              altLabel={a.fields.alt}
            />

            <ModalActions
              t={t}
              onCancel={() => setEditing(null)}
              submitLabel={isNew ? a.addDeal : t.admin.save}
              disabled={!validDeal}
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
