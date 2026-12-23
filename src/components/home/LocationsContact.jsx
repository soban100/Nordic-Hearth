import { MapPin, Clock, Sparkles, MessageCircle, ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOrders } from '@/context/OrderContext';
import { Reveal } from '@/components/home/StorySection';

// Icons matching the three "What to Write" prompts: experience, feedback, service details.
const promptIcons = [Sparkles, MessageCircle, ClipboardList];

// Locations and the "Share Your Experience" contact form.
// Both are managed from Admin -> Locations and Admin -> Contact Us, and
// submitted messages land in Admin -> Inbox.
export default function LocationsContact() {
  const { lang, content, addMessage } = useOrders();
  const locations = content.locations;
  const l = locations[lang] || locations.en;
  const contact = content.contact[lang] || content.contact.en;
  const topics = content.contact.topics || [];
  const prompts = contact.prompts || [];

  const [sent, setSent] = useState(false);
  const [form, setForm] = useState(() => ({
    name: '',
    email: '',
    phone: '',
    topic: topics[0]?.id || '',
    message: '',
  }));

  // Keep the selected topic valid if the visitor switches language or the
  // topic list is edited in the admin panel.
  useEffect(() => {
    if (!topics.some((topic) => topic.id === form.topic)) {
      setForm((prev) => ({ ...prev, topic: topics[0]?.id || '' }));
    }
    // Only re-check when the topic list itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    const chosen = topics.find((topic) => topic.id === form.topic) || topics[0];
    const topicLabel = chosen ? (lang === 'fi' ? chosen.fi || chosen.en : chosen.en) : '';

    // Save the message to the admin Inbox, filed under feedback / service / help.
    addMessage({
      category: chosen?.category || 'feedback',
      topicId: chosen?.id || '',
      topic: topicLabel,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
      lang,
    });
    setSent(true);
  }

  return (
    <section id="locations" className="py-20 sm:py-28 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Locations */}
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {l.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {l.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:gap-8 md:grid-cols-3">
          {(locations.items || []).map((loc) => (
            <Reveal key={loc.id || loc.city}>
              <div className="gold-frame h-full bg-white rounded-3xl border border-ink/5 p-7 sm:p-8 lg:p-10 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <h3 className="font-display text-2xl sm:text-[1.7rem] font-semibold flex items-center gap-2.5">
                  <span className="w-11 h-11 rounded-full bg-terracotta-pale text-terracotta flex items-center justify-center shrink-0">
                    <MapPin size={20} />
                  </span>
                  {loc.city}
                </h3>
                <p className="mt-5 text-base text-slate-soft leading-relaxed flex-1">
                  {loc.address}
                </p>
                <p className="mt-4 pt-4 border-t border-ink/10 text-base text-slate-soft flex items-center gap-2">
                  <Clock size={17} className="text-terracotta" />
                  {(loc.hours && (loc.hours[lang] || loc.hours.en)) || ''}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Contact form */}
        <div id="contact" className="mt-20 scroll-mt-24">
          <Reveal>
            <div className="gold-frame max-w-2xl mx-auto bg-white rounded-3xl border border-ink/5 p-8 sm:p-10 shadow-sm">
              {/* Heading + sub-heading */}
              <div className="text-center">
                <p className="text-terracotta font-semibold text-xs uppercase tracking-[0.25em]">
                  {contact.heading}
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">{contact.title}</h3>
                <p className="mt-2 font-display text-lg italic text-terracotta">
                  {contact.subtitle}
                </p>
                <p className="mt-4 text-sm text-slate-soft leading-relaxed max-w-xl mx-auto">
                  {contact.intro}
                </p>
              </div>

              {sent ? (
                <div className="mt-8 bg-forest-pale text-forest-light rounded-2xl p-6 text-center font-medium">
                  {contact.success}
                </div>
              ) : (
                <form onSubmit={submit} className="mt-9 space-y-6">
                  {/* Sub-heading: personal details */}
                  <div>
                    <div className="flex items-center gap-3">
                      <h4 className="font-display text-lg font-semibold">{contact.detailsHeading}</h4>
                      <span className="h-px flex-1 bg-ink/10" />
                    </div>
                    <p className="mt-1 text-xs text-slate-soft">{contact.detailsHint}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <label className="block">
                      <span className="text-sm font-medium">{contact.name}</span>
                      <input
                        required
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium">{contact.email}</span>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      />
                    </label>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <label className="block">
                      <span className="text-sm font-medium">{contact.phone}</span>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium">{contact.topic}</span>
                      <select
                        value={form.topic}
                        onChange={(e) => update('topic', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      >
                        {topics.map((topic) => (
                          <option key={topic.id} value={topic.id}>
                            {lang === 'fi' ? topic.fi || topic.en : topic.en}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Sub-heading: what to write, with three prompt cards */}
                  <div className="pt-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-display text-lg font-semibold">{contact.guideHeading}</h4>
                      <span className="h-px flex-1 bg-ink/10" />
                    </div>
                    <p className="mt-1 text-xs text-slate-soft">{contact.guideHint}</p>

                    <div className="mt-4 grid sm:grid-cols-3 gap-3">
                      {prompts.map((prompt, index) => {
                        const Icon = promptIcons[index] || Sparkles;
                        return (
                          <div
                            key={prompt.title + index}
                            className="rounded-2xl bg-noir border border-ink/10 p-4 text-left"
                          >
                            <span className="w-8 h-8 rounded-lg bg-terracotta-pale text-terracotta flex items-center justify-center">
                              <Icon size={15} />
                            </span>
                            <p className="mt-3 font-display text-base font-semibold text-terracotta-light">
                              {prompt.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-soft leading-relaxed">{prompt.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sub-heading: message */}
                  <div>
                    <div className="flex items-center gap-3">
                      <h4 className="font-display text-lg font-semibold">{contact.messageHeading}</h4>
                      <span className="h-px flex-1 bg-ink/10" />
                    </div>
                    <label className="block mt-4">
                      <span className="text-sm font-medium">{contact.message}</span>
                      <textarea
                        required
                        rows={5}
                        placeholder={contact.messagePlaceholder}
                        value={form.message}
                        onChange={(e) => update('message', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-2.5 placeholder:text-slate-soft/50 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-terracotta hover:bg-terracotta-dark text-noir font-semibold px-8 py-3 rounded-full transition-colors"
                  >
                    {contact.send}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
