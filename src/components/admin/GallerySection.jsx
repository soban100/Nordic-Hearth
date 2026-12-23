import { useState } from 'react';
import { Plus, Pencil, Trash2, Images } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { galleryImages as defaultGallery } from '@/data/gallery';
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

const emptyImage = () => ({ id: '', img: '', alt: '', caption: '', captionFi: '' });

// Gallery editor: page heading (EN/FI) plus the list of photos with bilingual
// captions. Saving updates /gallery immediately.

export default function GallerySection() {
  const { lang, content, setContent, resetContent, galleryImages, replaceGalleryImages } =
    useOrders();
  const t = copy[lang];
  const a = t.admin.gallery;

  const [editLang, setEditLang] = useState(lang);
  const [draft, setDraft] = useState(() => ({
    heading: clone(content.gallery),
    items: clone(galleryImages),
  }));
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);

  const dirty =
    JSON.stringify(draft) !== JSON.stringify({ heading: content.gallery, items: galleryImages });

  function update(updater) {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setSaved(false);
  }

  function save() {
    setContent((prev) => ({ ...prev, gallery: clone(draft.heading) }));
    replaceGalleryImages(clone(draft.items));
    setSaved(true);
  }

  function restore() {
    if (!window.confirm(t.admin.confirmRestore)) return;
    const freshHeading = resetContent('gallery');
    replaceGalleryImages(clone(defaultGallery));
    setDraft({ heading: clone(freshHeading), items: clone(defaultGallery) });
    setSaved(false);
  }

  const head = draft.heading[editLang] || draft.heading.en || {};
  const setHead = (field, value) =>
    update((prev) => ({
      ...prev,
      heading: { ...prev.heading, [editLang]: { ...prev.heading[editLang], [field]: value } },
    }));

  function openAdd() {
    setEditing(emptyImage());
    setIsNew(true);
  }

  function openEdit(image) {
    setEditing({
      id: image.id,
      img: image.img || '',
      alt: image.alt || '',
      caption: image.caption || '',
      captionFi: image.captionFi || '',
    });
    setIsNew(false);
  }

  const validImage = editing && editing.img.trim() !== '';

  function saveImage(e) {
    e.preventDefault();
    if (!validImage) return;
    const payload = {
      id: editing.id || uid('img'),
      img: editing.img.trim(),
      alt: editing.alt.trim() || editing.caption.trim() || editing.captionFi.trim() || 'Gallery image',
      caption: editing.caption.trim(),
      captionFi: editing.captionFi.trim() || editing.caption.trim(),
    };
    update((prev) => ({
      ...prev,
      items: isNew
        ? [...prev.items, payload]
        : prev.items.map((entry) => (entry.id === payload.id ? payload : entry)),
    }));
    setEditing(null);
  }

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

      {/* Images */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <Images size={18} className="text-terracotta" />
          {t.admin.sections.gallery}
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
          {a.addImage}
        </button>
      </div>

      {draft.items.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
          <Images size={28} className="mx-auto" />
          <p className="mt-3 text-sm">{a.empty}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {draft.items.map((image) => (
            <article
              key={image.id}
              className="rounded-2xl bg-white border border-ink/10 overflow-hidden flex flex-col"
            >
              <img
                src={image.img}
                alt={image.alt || image.caption}
                className="w-full h-40 object-cover border-b border-ink/10"
              />
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm leading-snug">
                    {lang === 'fi' ? image.captionFi || image.caption : image.caption}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-soft line-clamp-2">{image.alt}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <IconButton label={a.editImage} onClick={() => openEdit(image)}>
                    <Pencil size={15} />
                  </IconButton>
                  <IconButton
                    label={t.admin.delete}
                    danger
                    onClick={() => {
                      if (!window.confirm(t.admin.confirmDelete)) return;
                      update((prev) => ({
                        ...prev,
                        items: prev.items.filter((entry) => entry.id !== image.id),
                      }));
                    }}
                  >
                    <Trash2 size={15} />
                  </IconButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <SaveBar dirty={dirty} saved={saved} onSave={save} onRestore={restore} t={t} />

      {editing && (
        <Modal title={isNew ? a.newImage : a.editImage} onClose={() => setEditing(null)} t={t}>
          <form onSubmit={saveImage} className="space-y-5">
            <ImageField
              t={t}
              url={editing.img}
              onUrlChange={(v) => setEditing((p) => ({ ...p, img: v }))}
              alt={editing.alt}
              onAltChange={(v) => setEditing((p) => ({ ...p, alt: v }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.caption}
                value={editing.caption}
                onChange={(v) => setEditing((p) => ({ ...p, caption: v }))}
              />
              <Field
                label={a.fields.captionFi}
                value={editing.captionFi}
                onChange={(v) => setEditing((p) => ({ ...p, captionFi: v }))}
              />
            </div>
            <ModalActions
              t={t}
              onCancel={() => setEditing(null)}
              submitLabel={isNew ? a.addImage : t.admin.save}
              disabled={!validImage}
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
