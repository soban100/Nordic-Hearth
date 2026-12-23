import { useState } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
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
  uid,
  useSectionDraft,
} from '@/components/admin/ui';

const DEFAULT_IMG =
  'https://images.pexels.com/photos/41063193/pexels-photo-41063193.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const emptyOption = () => ({
  id: '',
  img: '',
  alt: '',
  title: { en: '', fi: '' },
  body: { en: '', fi: '' },
});

// Catering editor: section heading, button label and the catering option cards
// shown on the Home page. Everything is part of one draft until saved.

export default function CateringSection() {
  const { lang } = useOrders();
  const t = copy[lang];
  const a = t.admin.catering;

  const [editLang, setEditLang] = useState(lang);
  const { draft, setDraft, dirty, saved, save, restore } = useSectionDraft('catering');
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);

  const text = draft[editLang] || draft.en || {};
  const setText = (field, value) =>
    setDraft((prev) => ({
      ...prev,
      [editLang]: { ...prev[editLang], [field]: value },
    }));

  function openAdd() {
    setEditing(emptyOption());
    setIsNew(true);
  }

  function openEdit(option) {
    setEditing({
      id: option.id,
      img: option.img || '',
      alt: option.alt || '',
      title: { en: option.title?.en || '', fi: option.title?.fi || '' },
      body: { en: option.body?.en || '', fi: option.body?.fi || '' },
    });
    setIsNew(false);
  }

  function setEditingBilingual(field, sub, value) {
    setEditing((prev) => ({ ...prev, [field]: { ...prev[field], [sub]: value } }));
  }

  const validOption = editing && (editing.title.en.trim() !== '' || editing.title.fi.trim() !== '');

  function saveOption(e) {
    e.preventDefault();
    if (!validOption) return;
    const titleEn = editing.title.en.trim();
    const titleFi = editing.title.fi.trim();
    const bodyEn = editing.body.en.trim();
    const bodyFi = editing.body.fi.trim();
    const payload = {
      id: editing.id || uid('opt'),
      img: editing.img.trim() || DEFAULT_IMG,
      alt: editing.alt.trim() || titleEn || titleFi || 'Catering',
      title: { en: titleEn || titleFi, fi: titleFi || titleEn },
      body: { en: bodyEn || bodyFi, fi: bodyFi || bodyEn },
    };
    setDraft((prev) => ({
      ...prev,
      options: isNew
        ? [...(prev.options || []), payload]
        : (prev.options || []).map((entry) => (entry.id === payload.id ? payload : entry)),
    }));
    setEditing(null);
  }

  const options = draft.options || [];

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <LangTabs lang={editLang} setLang={setEditLang} t={t} />
      </SectionHead>

      {/* Section heading */}
      <Panel className="mt-6">
        <GroupTitle>{t.admin.sections.catering}</GroupTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label={a.fields.heading}
            value={text.heading}
            onChange={(v) => setText('heading', v)}
          />
          <Field
            label={a.fields.title}
            value={text.title}
            onChange={(v) => setText('title', v)}
          />
          <Field
            label={a.fields.book}
            value={text.book}
            onChange={(v) => setText('book', v)}
          />
        </div>
      </Panel>

      {/* Options */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <Users size={18} className="text-terracotta" />
          {a.optionsHeading}
          <span className="text-sm font-body font-normal text-slate-soft">({options.length})</span>
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} />
          {a.addOption}
        </button>
      </div>

      {options.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
          <Users size={28} className="mx-auto" />
          <p className="mt-3 text-sm">{a.empty}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          {options.map((option) => {
            const title = option.title?.[editLang] || option.title?.en || '';
            const body = option.body?.[editLang] || option.body?.en || '';
            return (
              <article
                key={option.id}
                className="rounded-2xl bg-white border border-ink/10 p-4 flex flex-col sm:flex-row gap-4"
              >
                <img
                  src={option.img}
                  alt={option.alt || title}
                  className="w-full sm:w-28 h-40 sm:h-28 rounded-xl object-cover shrink-0 border border-ink/10"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug">{title}</h3>
                      <p className="text-xs text-slate-soft">
                        {editLang === 'fi' ? option.title?.en : option.title?.fi}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <IconButton label={a.editOption} onClick={() => openEdit(option)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={t.admin.delete}
                        danger
                        onClick={() => {
                          if (!window.confirm(t.admin.confirmDelete)) return;
                          setDraft((prev) => ({
                            ...prev,
                            options: (prev.options || []).filter((entry) => entry.id !== option.id),
                          }));
                        }}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </div>
                  {body && <p className="mt-1.5 text-sm text-slate-soft">{body}</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SaveBar
        dirty={dirty}
        saved={saved}
        onSave={save}
        onRestore={() => restore(t)}
        t={t}
      />

      {editing && (
        <Modal
          title={isNew ? a.newOption : a.editOption}
          onClose={() => setEditing(null)}
          t={t}
          wide
        >
          <form onSubmit={saveOption} className="space-y-5">
            <ImageField
              t={t}
              url={editing.img}
              onUrlChange={(v) => setEditing((p) => ({ ...p, img: v }))}
              alt={editing.alt}
              onAltChange={(v) => setEditing((p) => ({ ...p, alt: v }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.optionTitle}
                value={editing.title.en}
                onChange={(v) => setEditingBilingual('title', 'en', v)}
              />
              <Field
                label={a.fields.optionTitleFi}
                value={editing.title.fi}
                onChange={(v) => setEditingBilingual('title', 'fi', v)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.optionBody}
                rows={3}
                value={editing.body.en}
                onChange={(v) => setEditingBilingual('body', 'en', v)}
              />
              <Field
                label={a.fields.optionBodyFi}
                rows={3}
                value={editing.body.fi}
                onChange={(v) => setEditingBilingual('body', 'fi', v)}
              />
            </div>
            <ModalActions
              t={t}
              onCancel={() => setEditing(null)}
              submitLabel={isNew ? a.addOption : t.admin.save}
              disabled={!validOption}
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
