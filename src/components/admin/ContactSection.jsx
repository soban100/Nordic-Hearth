import { useState } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import {
  SectionHead,
  Field,
  Select,
  LangTabs,
  SaveBar,
  Panel,
  GroupTitle,
  uid,
  useSectionDraft,
} from '@/components/admin/ui';

const TOPIC_CATEGORIES = ['feedback', 'service', 'help'];

// Contact Us editor: all copy of the "Share Your Experience" form (EN + FI)
// and the shared topic list. Each topic is mapped to an Inbox category
// (feedback / service / help), so new form topics land in the right place.

export default function ContactSection() {
  const { lang } = useOrders();
  const t = copy[lang];
  const a = t.admin.contact;
  const f = a.fields;

  const [editLang, setEditLang] = useState(lang);
  const { draft, setDraft, dirty, saved, save, restore } = useSectionDraft('contact');

  const text = draft[editLang] || draft.en || {};
  const prompts = text.prompts || [];
  const topics = draft.topics || [];

  const setText = (field, value) =>
    setDraft((prev) => ({
      ...prev,
      [editLang]: { ...prev[editLang], [field]: value },
    }));

  const setPrompt = (index, key, value) =>
    setDraft((prev) => ({
      ...prev,
      [editLang]: {
        ...prev[editLang],
        prompts: (prev[editLang].prompts || []).map((prompt, i) =>
          i === index ? { ...prompt, [key]: value } : prompt
        ),
      },
    }));

  const setTopic = (index, key, value) =>
    setDraft((prev) => ({
      ...prev,
      topics: (prev.topics || []).map((topic, i) =>
        i === index ? { ...topic, [key]: value } : topic
      ),
    }));

  function addTopic() {
    setDraft((prev) => ({
      ...prev,
      topics: [...(prev.topics || []), { id: uid('topic'), category: 'feedback', en: '', fi: '' }],
    }));
  }

  function removeTopic(index) {
    setDraft((prev) => {
      const list = prev.topics || [];
      if (list.length <= 1) return prev; // at least one topic must remain
      return { ...prev, topics: list.filter((_, i) => i !== index) };
    });
  }

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle}>
        <LangTabs lang={editLang} setLang={setEditLang} t={t} />
      </SectionHead>

      <div className="mt-6 space-y-5">
        {/* Heading & intro */}
        <Panel>
          <GroupTitle>{a.groups.header}</GroupTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={f.heading} value={text.heading} onChange={(v) => setText('heading', v)} />
            <Field label={f.title} value={text.title} onChange={(v) => setText('title', v)} />
            <Field
              className="sm:col-span-2"
              label={f.subtitle}
              value={text.subtitle}
              onChange={(v) => setText('subtitle', v)}
            />
            <Field
              className="sm:col-span-2"
              label={f.intro}
              rows={3}
              value={text.intro}
              onChange={(v) => setText('intro', v)}
            />
          </div>
        </Panel>

        {/* Your Details */}
        <Panel>
          <GroupTitle>{a.groups.details}</GroupTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label={f.detailsHeading}
              value={text.detailsHeading}
              onChange={(v) => setText('detailsHeading', v)}
            />
            <Field
              label={f.detailsHint}
              value={text.detailsHint}
              onChange={(v) => setText('detailsHint', v)}
            />
            <Field label={f.name} value={text.name} onChange={(v) => setText('name', v)} />
            <Field label={f.email} value={text.email} onChange={(v) => setText('email', v)} />
            <Field label={f.phone} value={text.phone} onChange={(v) => setText('phone', v)} />
            <Field label={f.topic} value={text.topic} onChange={(v) => setText('topic', v)} />
          </div>
        </Panel>

        {/* What to Write + prompts */}
        <Panel>
          <GroupTitle>{a.groups.guide}</GroupTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label={f.guideHeading}
              value={text.guideHeading}
              onChange={(v) => setText('guideHeading', v)}
            />
            <Field
              label={f.guideHint}
              value={text.guideHint}
              onChange={(v) => setText('guideHint', v)}
            />
          </div>
          <div className="mt-5 space-y-3">
            {prompts.map((prompt, index) => (
              <div
                key={index}
                className="rounded-2xl border border-ink/10 bg-noir/60 p-4 space-y-3"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-terracotta inline-flex items-center gap-1.5">
                  <Sparkles size={12} />
                  {a.promptLabel} {index + 1}
                </p>
                <Field
                  label={f.promptTitle}
                  value={prompt.title}
                  onChange={(v) => setPrompt(index, 'title', v)}
                />
                <Field
                  label={f.promptText}
                  rows={2}
                  value={prompt.text}
                  onChange={(v) => setPrompt(index, 'text', v)}
                />
              </div>
            ))}
          </div>
        </Panel>

        {/* Message field + button */}
        <Panel>
          <GroupTitle>{a.groups.messageBox}</GroupTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              className="sm:col-span-2"
              label={f.messageHeading}
              value={text.messageHeading}
              onChange={(v) => setText('messageHeading', v)}
            />
            <Field label={f.message} value={text.message} onChange={(v) => setText('message', v)} />
            <Field label={f.send} value={text.send} onChange={(v) => setText('send', v)} />
            <Field
              className="sm:col-span-2"
              label={f.messagePlaceholder}
              rows={2}
              value={text.messagePlaceholder}
              onChange={(v) => setText('messagePlaceholder', v)}
            />
            <Field
              className="sm:col-span-2"
              label={f.success}
              rows={2}
              value={text.success}
              onChange={(v) => setText('success', v)}
            />
          </div>
        </Panel>

        {/* Shared topics */}
        <Panel>
          <GroupTitle>{a.groups.topics}</GroupTitle>
          <p className="mt-2 text-sm text-slate-soft">{a.topicsHint}</p>
          <div className="mt-4 space-y-3">
            {topics.map((topic, index) => (
              <div
                key={topic.id || index}
                className="rounded-2xl border border-ink/10 bg-noir/60 p-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:items-end"
              >
                <Field
                  label={a.topicEn}
                  value={topic.en}
                  onChange={(v) => setTopic(index, 'en', v)}
                />
                <Field
                  label={a.topicFi}
                  value={topic.fi}
                  onChange={(v) => setTopic(index, 'fi', v)}
                />
                <Select
                  label={a.topicCategory}
                  value={topic.category || 'feedback'}
                  onChange={(v) => setTopic(index, 'category', v)}
                  options={TOPIC_CATEGORIES.map((cat) => ({
                    value: cat,
                    label: a.categoryNames[cat] || cat,
                  }))}
                />
                <button
                  type="button"
                  onClick={() => removeTopic(index)}
                  disabled={topics.length <= 1}
                  aria-label={a.removeTopic}
                  title={a.removeTopic}
                  className="w-10 h-10 rounded-full border border-ink/10 text-slate-soft hover:border-red-400/60 hover:text-red-300 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors mb-0.5"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addTopic}
            className="mt-4 inline-flex items-center gap-1.5 border border-terracotta/50 text-terracotta hover:bg-terracotta hover:text-noir hover:border-terracotta text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <Plus size={15} />
            {a.addTopic}
          </button>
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
