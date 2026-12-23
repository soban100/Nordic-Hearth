import { useState } from 'react';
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
  useSectionDraft,
} from '@/components/admin/ui';

// Buffet editor: changes the copy and image of the Buffet section on the Home
// page. Edits stay in a local draft until "Save Changes" is pressed.

export default function BuffetSection() {
  const { lang } = useOrders();
  const t = copy[lang];
  const a = t.admin.buffet;

  const [editLang, setEditLang] = useState(lang);
  const { draft, setDraft, dirty, saved, save, restore } = useSectionDraft('buffet');

  const text = draft[editLang] || draft.en || {};
  const setText = (field, value) =>
    setDraft((prev) => ({
      ...prev,
      [editLang]: { ...prev[editLang], [field]: value },
    }));

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <LangTabs lang={editLang} setLang={setEditLang} t={t} />
      </SectionHead>

      <div className="mt-6 space-y-5">
        <Panel>
          <GroupTitle>{t.admin.media}</GroupTitle>
          <div className="mt-4">
            <ImageField
              t={t}
              url={draft.img}
              onUrlChange={(v) => setDraft((prev) => ({ ...prev, img: v }))}
              alt={draft.alt}
              onAltChange={(v) => setDraft((prev) => ({ ...prev, alt: v }))}
            />
          </div>
        </Panel>

        <Panel>
          <GroupTitle>{t.admin.sections.buffet}</GroupTitle>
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
              className="sm:col-span-2"
              label={a.fields.body}
              rows={3}
              value={text.body}
              onChange={(v) => setText('body', v)}
            />
            <Field
              label={a.fields.badge}
              value={text.badge}
              onChange={(v) => setText('badge', v)}
            />
            <Field
              label={a.fields.hoursLabel}
              value={text.hoursLabel}
              onChange={(v) => setText('hoursLabel', v)}
            />
            <Field
              label={a.fields.hours}
              value={text.hours}
              onChange={(v) => setText('hours', v)}
            />
            <Field
              label={a.fields.priceLabel}
              value={text.priceLabel}
              onChange={(v) => setText('priceLabel', v)}
            />
            <Field
              label={a.fields.price}
              value={text.price}
              onChange={(v) => setText('price', v)}
            />
            <Field
              label={a.fields.order}
              value={text.order}
              onChange={(v) => setText('order', v)}
            />
            <Field
              className="sm:col-span-2"
              label={a.fields.catering}
              value={text.catering}
              onChange={(v) => setText('catering', v)}
            />
          </div>
        </Panel>
      </div>

      <SaveBar
        dirty={dirty}
        saved={saved}
        onSave={save}
        onRestore={() => restore(t)}
        t={t}
      />
    </div>
  );
}
