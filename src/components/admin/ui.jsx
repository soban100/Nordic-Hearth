import { useEffect, useRef, useState } from 'react';
import { Save, RotateCcw, Check, X, Globe, ImagePlus, Loader2, UploadCloud } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { fileToImageDataUrl } from '@/utils/imageUpload';

// Shared building blocks for the admin sections: inputs, modal dialog,
// language tabs, the save bar and the draft hook used by every content editor.

export const clone = (value) => JSON.parse(JSON.stringify(value));

export const uid = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const inputCls =
  'w-full rounded-xl border border-ink/10 bg-noir px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-soft/50 focus:outline-none focus:border-terracotta/60 focus:ring-2 focus:ring-terracotta/40 transition-colors';

export const selectCls = `${inputCls} appearance-none`;

// Small uppercase group heading used to break long forms into readable parts.
export function GroupTitle({ children }) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="font-display text-lg font-semibold text-cream">{children}</h2>
      <span className="h-px flex-1 bg-ink/10" />
    </div>
  );
}

// Panel card for admin content blocks.
export function Panel({ children, className = '' }) {
  return (
    <div className={`rounded-3xl bg-white border border-ink/10 p-5 sm:p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function SectionHead({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-slate-soft max-w-2xl leading-relaxed">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// Text input or (when `rows` is set) textarea with a label above it.
export function Field({ label, value, onChange, type = 'text', rows, hint, className = '', ...rest }) {
  const shared = {
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
    className: inputCls,
    ...rest,
  };
  return (
    <label className={`block ${className}`}>
      {label && <span className="text-sm font-medium text-cream">{label}</span>}
      {rows ? (
        <textarea rows={rows} {...shared} className={`mt-1.5 ${inputCls}`} />
      ) : (
        <input type={type} {...shared} className={`mt-1.5 ${inputCls}`} />
      )}
      {hint && <span className="mt-1 block text-xs text-slate-soft">{hint}</span>}
    </label>
  );
}

export function Select({ label, value, onChange, options, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="text-sm font-medium text-cream">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 ${selectCls}`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// Image upload + alt text, used by every admin form that sets an image.
// Staff click the box to choose a file or drag an image onto it; the file is
// resized and converted to a compact data URL. A live preview shows the chosen
// image so staff can confirm the right picture before saving.
export function ImageField({ url, onUrlChange, alt, onAltChange, t, altLabel, hint }) {
  const inputRef = useRef(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const a = t.admin;
  const errorMessage = (code) => {
    if (code === 'type') return a.imageTypeError;
    if (code === 'size') return a.imageSizeError;
    if (code === 'tooBig') return a.imageTooBigError;
    return a.imageReadError;
  };

  async function acceptFile(file) {
    if (!file || busy) return;
    setError('');
    setBusy(true);
    try {
      const dataUrl = await fileToImageDataUrl(file);
      onUrlChange(dataUrl);
    } catch (err) {
      setError(errorMessage(err?.message));
    } finally {
      setBusy(false);
    }
  }

  function openPicker() {
    if (busy) return;
    setError('');
    inputRef.current?.click();
  }

  function onInputChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    acceptFile(file);
  }

  const hasFiles = (event) =>
    Array.from(event.dataTransfer?.types || []).includes('Files');

  function onDragEnter(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  function onDragOver(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  function onDragLeave(event) {
    if (!hasFiles(event)) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  }

  function onDrop(event) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) acceptFile(file);
  }

  const zoneLabel = busy
    ? a.imageProcessing
    : dragging
      ? a.imageDropActive
      : url
        ? a.imageReplace
        : a.imageDrop;

  return (
    <div
      className={
        onAltChange
          ? 'grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'
          : 'min-w-0'
      }
    >
      {/* Click-to-select / drag-and-drop upload box */}
      <div className="min-w-0">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={onInputChange}
          className="sr-only"
          tabIndex={-1}
          data-image-input
          aria-label={a.imageDrop}
        />
        <div
          role="button"
          tabIndex={busy ? -1 : 0}
          data-image-dropzone
          aria-label={zoneLabel}
          aria-busy={busy}
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openPicker();
            }
          }}
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`group relative w-full h-48 rounded-2xl overflow-hidden border-2 border-dashed flex flex-col items-center justify-center text-center px-4 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60 ${
            dragging
              ? 'border-terracotta bg-terracotta/10'
              : 'border-ink/15 bg-noir hover:border-terracotta/60'
          } ${busy ? 'cursor-wait' : ''}`}
        >
          {url ? (
            <>
              <img
                src={url}
                alt=""
                className={`absolute inset-0 w-full h-full object-cover transition-opacity ${
                  busy ? 'opacity-40' : 'group-hover:opacity-70'
                }`}
              />
              <span
                className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/70 backdrop-blur-sm px-3 py-2 text-xs font-semibold text-cream transition-opacity ${
                  dragging ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100'
                }`}
              >
                <UploadCloud size={14} className="text-terracotta shrink-0" />
                {zoneLabel}
              </span>
            </>
          ) : (
            <span className="pointer-events-none flex flex-col items-center">
              <span
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                  dragging ? 'bg-terracotta text-noir' : 'bg-terracotta/15 text-terracotta'
                }`}
              >
                <ImagePlus size={20} />
              </span>
              <span className="mt-3 text-sm font-semibold text-cream">{zoneLabel}</span>
              <span className="mt-1 text-xs text-slate-soft">{a.imageDropHint}</span>
            </span>
          )}

          {busy && (
            <span className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/65 text-sm font-medium text-cream">
              <Loader2 size={22} className="animate-spin text-terracotta" />
              {a.imageProcessing}
            </span>
          )}
        </div>
        {!onAltChange && hint && (
          <p className="mt-2 text-xs text-slate-soft leading-relaxed">{hint}</p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-300">
            {error}
          </p>
        )}
      </div>

      {/* Optional alt text (accessibility description) */}
      {onAltChange && (
        <div className="space-y-3 min-w-0">
          <Field
            label={altLabel || a.imageAlt}
            value={alt}
            onChange={onAltChange}
          />
          {hint && <p className="text-xs text-slate-soft leading-relaxed">{hint}</p>}
        </div>
      )}
    </div>
  );
}

// EN / FI switch for bilingual text editing.
export function LangTabs({ lang, setLang, t }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-noir px-2 py-1.5">
      <Globe size={14} className="text-terracotta ml-1.5" />
      <span className="text-xs font-medium text-slate-soft hidden sm:inline pr-1">
        {t.admin.contentLang}
      </span>
      {[
        { key: 'en', label: t.admin.english },
        { key: 'fi', label: t.admin.finnish },
      ].map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => setLang(item.key)}
          aria-pressed={lang === item.key}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
            lang === item.key
              ? 'bg-terracotta text-noir'
              : 'text-slate-soft hover:text-cream'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

// Sticky bottom bar with the save + restore actions for draft-based editors.
export function SaveBar({ dirty, saved, onSave, onRestore, t }) {
  return (
    <div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-terracotta/25 bg-noir/95 backdrop-blur-md px-4 py-3 shadow-xl shadow-black/50">
      <span
        role="status"
        className={`inline-flex items-center gap-1.5 text-sm font-medium ${
          saved ? 'text-forest-light' : dirty ? 'text-terracotta-light' : 'text-slate-soft'
        }`}
      >
        {saved && <Check size={15} />}
        {saved ? t.admin.saved : dirty ? t.admin.unsaved : ''}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRestore}
          className="inline-flex items-center gap-1.5 border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
        >
          <RotateCcw size={14} />
          {t.admin.restore}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!dirty}
          className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark disabled:opacity-40 disabled:cursor-not-allowed text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          <Save size={14} />
          {t.admin.save}
        </button>
      </div>
    </div>
  );
}

// Centered dialog used for "Add / Edit" forms across the admin sections.
export function Modal({ title, onClose, children, t, wide = false }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${
          wide ? 'max-w-3xl' : 'max-w-2xl'
        } my-6 rounded-3xl bg-noir border border-terracotta/35 shadow-2xl shadow-black/70`}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-ink/10">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.admin.close}
            className="w-9 h-9 rounded-full border border-ink/10 text-slate-soft hover:bg-terracotta hover:text-noir hover:border-terracotta flex items-center justify-center transition-colors"
          >
            <X size={17} />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export function ModalActions({ onCancel, t, submitLabel, danger = false, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
      >
        {t.admin.cancel}
      </button>
      <button
        type="submit"
        disabled={disabled}
        className={`text-sm font-semibold px-6 py-2.5 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
          danger
            ? 'bg-red-500/90 hover:bg-red-500 text-cream'
            : 'bg-terracotta hover:bg-terracotta-dark text-noir'
        }`}
      >
        {submitLabel || t.admin.save}
      </button>
    </div>
  );
}

// Small icon-button pair used on list rows (edit / delete).
export function IconButton({ label, onClick, children, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none ${
        danger
          ? 'border-ink/10 text-slate-soft hover:border-red-400/60 hover:text-red-300 hover:bg-red-500/10'
          : 'border-ink/10 text-slate-soft hover:border-terracotta/60 hover:text-terracotta hover:bg-terracotta/10'
      }`}
    >
      {children}
    </button>
  );
}

// Keeps an editable draft of one content section. `save` writes the draft into
// the shared site content (so the public pages update immediately), `restore`
// confirms, resets that section to its defaults and refreshes the draft.
export function useSectionDraft(section) {
  const { content, setContent, resetContent } = useOrders();
  const [draft, setDraft] = useState(() => clone(content[section]));
  const [saved, setSaved] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(content[section]);

  function update(updater) {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setSaved(false);
  }

  function save() {
    setContent((prev) => ({ ...prev, [section]: clone(draft) }));
    setSaved(true);
  }

  function restore(t) {
    if (!window.confirm(t.admin.confirmRestore)) return;
    const fresh = resetContent(section);
    setDraft(clone(fresh));
    setSaved(false);
  }

  return { content, draft, update, setDraft: update, dirty, saved, save, restore };
}
