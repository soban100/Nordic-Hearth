import { useState } from 'react';
import { Plus, Pencil, Trash2, MapPin, Clock } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import {
  SectionHead,
  Field,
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

const emptyLocation = () => ({
  id: '',
  city: '',
  address: '',
  hours: { en: '', fi: '' },
});

// Locations editor: heading and the restaurant location cards (city, address,
// opening hours in English and Finnish). Cards appear on the Home page.

export default function LocationsSection() {
  const { lang } = useOrders();
  const t = copy[lang];
  const a = t.admin.locations;

  const [editLang, setEditLang] = useState(lang);
  const { draft, setDraft, dirty, saved, save, restore } = useSectionDraft('locations');
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);

  const text = draft[editLang] || draft.en || {};
  const setText = (field, value) =>
    setDraft((prev) => ({
      ...prev,
      [editLang]: { ...prev[editLang], [field]: value },
    }));

  function openAdd() {
    setEditing(emptyLocation());
    setIsNew(true);
  }

  function openEdit(loc) {
    setEditing({
      id: loc.id,
      city: loc.city || '',
      address: loc.address || '',
      hours: { en: loc.hours?.en || '', fi: loc.hours?.fi || '' },
    });
    setIsNew(false);
  }

  const validLocation =
    editing && editing.city.trim() !== '' && editing.address.trim() !== '';

  function saveLocation(e) {
    e.preventDefault();
    if (!validLocation) return;
    const hoursEn = editing.hours.en.trim();
    const hoursFi = editing.hours.fi.trim();
    const payload = {
      id: editing.id || uid('loc'),
      city: editing.city.trim(),
      address: editing.address.trim(),
      hours: { en: hoursEn || hoursFi, fi: hoursFi || hoursEn },
    };
    setDraft((prev) => ({
      ...prev,
      items: isNew
        ? [...(prev.items || []), payload]
        : (prev.items || []).map((entry) => (entry.id === payload.id ? payload : entry)),
    }));
    setEditing(null);
  }

  const items = draft.items || [];

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <LangTabs lang={editLang} setLang={setEditLang} t={t} />
      </SectionHead>

      {/* Section heading */}
      <Panel className="mt-6">
        <GroupTitle>{t.admin.sections.locations}</GroupTitle>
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
        </div>
      </Panel>

      {/* Locations */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <MapPin size={18} className="text-terracotta" />
          {a.itemsHeading}
          <span className="text-sm font-body font-normal text-slate-soft">({items.length})</span>
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} />
          {a.addLocation}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-14 text-center text-slate-soft">
          <MapPin size={28} className="mx-auto" />
          <p className="mt-3 text-sm">{a.empty}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((loc) => (
            <article key={loc.id} className="rounded-2xl bg-white border border-ink/10 p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-semibold flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-terracotta-pale text-terracotta flex items-center justify-center shrink-0">
                    <MapPin size={16} />
                  </span>
                  {loc.city}
                </h3>
                <div className="flex items-center gap-1.5 shrink-0">
                  <IconButton label={a.editLocation} onClick={() => openEdit(loc)}>
                    <Pencil size={15} />
                  </IconButton>
                  <IconButton
                    label={t.admin.delete}
                    danger
                    onClick={() => {
                      if (!window.confirm(t.admin.confirmDelete)) return;
                      setDraft((prev) => ({
                        ...prev,
                        items: (prev.items || []).filter((entry) => entry.id !== loc.id),
                      }));
                    }}
                  >
                    <Trash2 size={15} />
                  </IconButton>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-soft leading-relaxed flex-1">{loc.address}</p>
              <p className="mt-3 pt-3 border-t border-ink/10 text-sm text-slate-soft flex items-center gap-2">
                <Clock size={15} className="text-terracotta shrink-0" />
                {(loc.hours && (loc.hours[editLang] || loc.hours.en)) || ''}
              </p>
            </article>
          ))}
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
          title={isNew ? a.newLocation : a.editLocation}
          onClose={() => setEditing(null)}
          t={t}
        >
          <form onSubmit={saveLocation} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.city}
                value={editing.city}
                onChange={(v) => setEditing((p) => ({ ...p, city: v }))}
                required
              />
              <Field
                label={a.fields.address}
                value={editing.address}
                onChange={(v) => setEditing((p) => ({ ...p, address: v }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={a.fields.hours}
                value={editing.hours.en}
                onChange={(v) => setEditing((p) => ({ ...p, hours: { ...p.hours, en: v } }))}
              />
              <Field
                label={a.fields.hoursFi}
                value={editing.hours.fi}
                onChange={(v) => setEditing((p) => ({ ...p, hours: { ...p.hours, fi: v } }))}
              />
            </div>
            <ModalActions
              t={t}
              onCancel={() => setEditing(null)}
              submitLabel={isNew ? a.addLocation : t.admin.save}
              disabled={!validLocation}
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
