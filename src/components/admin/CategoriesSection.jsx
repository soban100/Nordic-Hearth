import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, LayoutGrid } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { categoryLabel, slugify } from '@/data/categories';
import {
  SectionHead,
  Field,
  ImageField,
  Modal,
  ModalActions,
  IconButton,
  SaveBar,
  clone,
  uid,
} from '@/components/admin/ui';

const emptyCategory = () => ({
  id: '',
  name: '',
  nameFi: '',
  slug: '',
  aliases: [],
  desc: '',
  descFi: '',
  img: '',
});

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Categories editor: create, rename (EN + FI), reorder and remove the menu
// categories used on /menu and /categories/:slug. Edited as one draft and
// saved together. Saving keeps dishes in sync: dishes follow a renamed
// category, and dishes in a removed category are removed with it.
export default function CategoriesSection() {
  const { lang, categories, items, replaceCategories, resetCategories } = useOrders();
  const t = copy[lang];
  const a = t.admin.categories;
  const f = a.fields;

  const [draft, setDraft] = useState(() => clone(categories));
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(categories);

  function update(updater) {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setSaved(false);
  }

  function save() {
    replaceCategories(clone(draft));
    setSaved(true);
  }

  function restore() {
    if (!window.confirm(a.confirmRestore)) return;
    const fresh = resetCategories();
    setDraft(clone(fresh));
    setSaved(false);
  }

  // --- List actions ---

  function move(index, delta) {
    update((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function dishCount(category) {
    // Dishes reference the category by its saved English name.
    const savedCat = categories.find((c) => c.id === category.id);
    const name = savedCat ? savedCat.name : category.name;
    return items.filter((item) => item.category === name).length;
  }

  function removeCategory(category) {
    if (draft.length <= 1) return;
    const count = dishCount(category);
    const message =
      count > 0
        ? a.confirmDeleteDishes.replace('{count}', String(count))
        : t.admin.confirmDelete;
    if (!window.confirm(message)) return;
    update((prev) => prev.filter((entry) => entry.id !== category.id));
  }

  // --- Add / Edit dialog ---

  function openAdd() {
    setEditing(emptyCategory());
    setIsNew(true);
    setSlugTouched(false);
  }

  function openEdit(category) {
    setEditing({
      ...emptyCategory(),
      ...clone(category),
      originalSlug: category.slug,
    });
    setIsNew(false);
    setSlugTouched(true);
  }

  function closeForm() {
    setEditing(null);
  }

  function setName(value) {
    setEditing((prev) => ({
      ...prev,
      name: value,
      slug: isNew && !slugTouched ? slugify(value) : prev.slug,
    }));
  }

  function setSlug(value) {
    setSlugTouched(true);
    setEditing((prev) => ({ ...prev, slug: value.toLowerCase().replace(/\s+/g, '-') }));
  }

  const nameTaken =
    editing &&
    editing.name.trim() !== '' &&
    draft.some(
      (c) => c.id !== editing.id && c.name.trim().toLowerCase() === editing.name.trim().toLowerCase()
    );

  const slugTaken =
    editing &&
    draft.some((c) => c.id !== editing.id && c.slug === editing.slug.trim());

  const validCategory =
    editing &&
    editing.name.trim() !== '' &&
    !nameTaken &&
    SLUG_PATTERN.test(editing.slug.trim()) &&
    !slugTaken;

  function saveCategory(e) {
    e.preventDefault();
    if (!validCategory) return;
    const name = editing.name.trim();
    const slug = slugify(editing.slug);
    const nameFi = editing.nameFi.trim() || name;
    const desc = editing.desc.trim();
    const descFi = editing.descFi.trim() || desc;
    const img = editing.img.trim();

    if (isNew) {
      update((prev) => [
        ...prev,
        { id: uid('cat'), name, nameFi, slug, aliases: [], desc, descFi, img },
      ]);
    } else {
      update((prev) =>
        prev.map((cat) => {
          if (cat.id === editing.id) {
            const aliases = new Set(
              (cat.aliases || []).filter((alias) => alias !== slug && alias !== editing.originalSlug)
            );
            // Keep the old address working after a slug change.
            if (editing.originalSlug && editing.originalSlug !== slug) {
              aliases.add(editing.originalSlug);
            }
            return {
              ...cat,
              name,
              nameFi,
              slug,
              aliases: [...aliases],
              desc,
              descFi,
              img,
            };
          }
          // The new slug becomes canonical, so drop it from other categories' aliases.
          return { ...cat, aliases: (cat.aliases || []).filter((alias) => alias !== slug) };
        })
      );
    }
    setEditing(null);
  }

  const previewImg = editing
    ? editing.img.trim() ||
      items.find(
        (item) =>
          item.category ===
          (categories.find((c) => c.id === editing.id)?.name ?? editing.name)
      )?.img
    : '';

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} />
          {a.addCategory}
        </button>
      </SectionHead>

      {draft.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
          <LayoutGrid size={28} className="mx-auto" />
          <p className="mt-3 text-sm">{a.empty}</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {draft.map((cat, index) => {
            const count = dishCount(cat);
            const img =
              cat.img.trim() ||
              items.find(
                (item) =>
                  item.category === (categories.find((c) => c.id === cat.id)?.name ?? cat.name)
              )?.img;
            const primaryName = categoryLabel(cat, lang);
            const altName = lang === 'fi' ? cat.name : cat.nameFi;
            const desc = lang === 'fi' ? cat.descFi || cat.desc : cat.desc;
            return (
              <article
                key={cat.id}
                className="rounded-2xl bg-white border border-ink/10 p-4 flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-28 h-36 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-ink/10 bg-noir flex items-center justify-center">
                  {img ? (
                    <img
                      src={img}
                      alt={primaryName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <LayoutGrid size={22} className="text-slate-soft" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-terracotta">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-mono text-slate-soft break-all">
                      /categories/{cat.slug || '…'}
                    </span>
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug">
                        {primaryName || '—'}
                      </h3>
                      {altName && altName !== primaryName && (
                        <p className="text-xs text-slate-soft">{altName}</p>
                      )}
                    </div>
                    <span className="text-xs font-medium text-slate-soft whitespace-nowrap bg-ink/5 rounded-full px-2.5 py-1">
                      {count} {a.dishesLabel}
                    </span>
                  </div>
                  {desc && <p className="mt-1.5 text-sm text-slate-soft">{desc}</p>}

                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={a.moveUp}
                      title={a.moveUp}
                      className="w-9 h-9 rounded-full border border-ink/10 text-slate-soft hover:border-terracotta/60 hover:text-terracotta hover:bg-terracotta/10 disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none flex items-center justify-center transition-colors"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === draft.length - 1}
                      aria-label={a.moveDown}
                      title={a.moveDown}
                      className="w-9 h-9 rounded-full border border-ink/10 text-slate-soft hover:border-terracotta/60 hover:text-terracotta hover:bg-terracotta/10 disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none flex items-center justify-center transition-colors"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <span className="ml-auto flex items-center gap-1.5">
                      <IconButton label={a.editCategory} onClick={() => openEdit(cat)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={t.admin.delete}
                        danger
                        disabled={draft.length <= 1}
                        onClick={() => removeCategory(cat)}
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

      {/* Add / Edit dialog */}
      {editing && (
        <Modal title={isNew ? a.newCategory : a.editCategory} onClose={closeForm} t={t} wide>
          <form onSubmit={saveCategory} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={f.name}
                value={editing.name}
                onChange={setName}
                required
                hint={nameTaken ? a.nameTaken : undefined}
              />
              <Field
                label={f.nameFi}
                value={editing.nameFi}
                onChange={(v) => setEditing((p) => ({ ...p, nameFi: v }))}
              />
            </div>

            <Field
              label={f.slug}
              value={editing.slug}
              onChange={setSlug}
              placeholder="e.g. main"
              hint={slugTaken ? a.slugTaken : f.slugHint}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={f.desc}
                rows={3}
                value={editing.desc}
                onChange={(v) => setEditing((p) => ({ ...p, desc: v }))}
              />
              <Field
                label={f.descFi}
                rows={3}
                value={editing.descFi}
                onChange={(v) => setEditing((p) => ({ ...p, descFi: v }))}
              />
            </div>

            <ImageField
              t={t}
              url={editing.img}
              onUrlChange={(v) => setEditing((p) => ({ ...p, img: v }))}
              hint={f.imgHint}
            />

            <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-noir p-3">
              <div className="w-24 h-16 rounded-xl overflow-hidden bg-terracotta-pale border border-ink/10 flex items-center justify-center shrink-0">
                {previewImg ? (
                  <img src={previewImg} alt="" className="w-full h-full object-cover" />
                ) : (
                  <LayoutGrid size={18} className="text-slate-soft" />
                )}
              </div>
              <div className="min-w-0 text-xs text-slate-soft">
                <p className="text-[11px] uppercase tracking-widest text-terracotta font-semibold">
                  {a.pageAddress}
                </p>
                <p className="mt-0.5 font-mono text-cream truncate">
                  /categories/{slugify(editing.slug) || '…'}
                </p>
              </div>
            </div>

            <ModalActions
              t={t}
              onCancel={closeForm}
              submitLabel={isNew ? a.addCategory : t.admin.save}
              disabled={!validCategory}
            />
          </form>
        </Modal>
      )}

      <SaveBar dirty={dirty} saved={saved} onSave={save} onRestore={restore} t={t} />
    </div>
  );
}
