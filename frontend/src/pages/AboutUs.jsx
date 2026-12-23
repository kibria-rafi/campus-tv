import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Target,
  Eye,
  Mail,
  MapPin,
  Send,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Radio,
  Newspaper,
  Tv,
  ArrowRight,
  Globe,
} from 'lucide-react';
import {
  FaYoutube,
  FaFacebook,
  FaInstagram,
  FaTiktok,
} from 'react-icons/fa';
import Loader from '../components/ui/Loader';
import { API_BASE } from '../config/api';
import { usePageMeta, SITE_URL } from '../hooks/usePageMeta';

const CONTACT_EMAIL = 'info@campustv.ac';
const MAPS_LINK = 'https://maps.app.goo.gl/iPgc4mEGBg6peBat7';
const MAP_EMBED_URL =
  'https://www.google.com/maps?q=23.8768956,90.3201592&z=16&output=embed';

const SUBJECTS = [
  { value: 'general', label: { bn: 'সাধারণ', en: 'General' } },
  { value: 'news-tip', label: { bn: 'নিউজ টিপ', en: 'News Tip' } },
  { value: 'advertising', label: { bn: 'বিজ্ঞাপন', en: 'Advertising' } },
  { value: 'technical', label: { bn: 'টেকনিক্যাল', en: 'Technical' } },
];

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-semibold text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-border bg-muted/40 focus:bg-background text-foreground px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brandRed placeholder:text-muted-foreground transition disabled:opacity-50';

function MapCard({ lang }) {
  const [embedFailed, setEmbedFailed] = useState(false);

  return (
    <div className="rounded-xl overflow-hidden border border-border bg-muted aspect-video relative">
      {embedFailed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted p-6 text-center">
          <MapPin
            size={40}
            className="text-brandRed"
          />
          <p className="text-sm font-semibold text-foreground">
            {lang === 'bn' ? 'ম্যাপ লোড হয়নি' : 'Map could not load'}
          </p>
          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-brandRed text-white px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition"
          >
            <ExternalLink size={14} />
            {lang === 'bn' ? 'Google Maps-এ দেখুন' : 'View on Google Maps'}
          </a>
        </div>
      ) : (
        <iframe
          title="Campus TV Location"
          src={MAP_EMBED_URL}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onError={() => setEmbedFailed(true)}
        />
      )}
    </div>
  );
}

export default function AboutUs({ lang }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: '',
    company: '', // honeypot
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');

  const change = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())
      e.name = lang === 'bn' ? 'নাম প্রয়োজন' : 'Name is required.';
    if (!form.email.trim())
      e.email = lang === 'bn' ? 'ইমেইল প্রয়োজন' : 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = lang === 'bn' ? 'সঠিক ইমেইল দিন' : 'Enter a valid email.';
    if (!form.message.trim())
      e.message = lang === 'bn' ? 'বার্তা প্রয়োজন' : 'Message is required.';
    else if (form.message.length > 2000)
      e.message =
        lang === 'bn'
          ? 'বার্তা ২০০০ অক্ষরের কম হতে হবে'
          : 'Message must be under 2000 characters.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus('loading');
    setServerError('');

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      setStatus('success');
      setForm({
        name: '',
        email: '',
        subject: 'general',
        message: '',
        company: '',
      });
    } catch (err) {
      setStatus('error');
      setServerError(
        err.message ||
          (lang === 'bn'
            ? 'বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।'
            : 'Could not send message. Please try again.')
      );
    }
  };

  const isLoading = status === 'loading';

  const aboutJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          name: 'About Campus TV',
          url: `${SITE_URL}/about`,
          mainEntity: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is Campus TV?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Campus TV (campustv.ac) is a student-driven university broadcasting and digital news platform in Bangladesh covering campus news, live TV streams, academic updates, and student programs in Bengali and English.',
              },
            },
            {
              '@type': 'Question',
              name: 'How can I watch Campus TV live?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'You can watch Campus TV live directly at https://campustv.ac/live or on the homepage at https://campustv.ac/.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do I contact Campus TV or submit a news tip?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'You can email info@campustv.ac or send a message using the contact form at https://campustv.ac/about or https://campustv.ac/contact.',
              },
            },
          ],
        },
      ],
    }),
    []
  );

  usePageMeta({
    title: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us',
    description:
      lang === 'bn'
        ? 'ক্যাম্পাস টিভি হলো একটি শিক্ষার্থী-চালিত ডিজিটাল মিডিয়া ও সম্প্রচার প্ল্যাটফর্ম।'
        : "Campus TV is a student-driven media platform capturing campus stories, live TV broadcasts, and youth talent.",
    path: '/about',
    jsonLd: aboutJsonLd,
  });

  const aboutContent = {
    bn: {
      eyebrow: 'শিক্ষার্থী-চালিত মিডিয়া প্ল্যাটফর্ম',
      title: 'ক্যাম্পাস টিভি সম্পর্কে',
      lead: 'ক্যাম্পাস টিভি হলো একটি শিক্ষার্থী-চালিত ডিজিটাল মিডিয়া প্ল্যাটফর্ম, যা ক্যাম্পাসের গল্প, সৃজনশীলতা এবং প্রাণবন্ত মুহূর্তগুলো তুলে ধরে। বিশেষ অনুষ্ঠান থেকে শুরু করে নানা আয়োজন—আমরা আজকের তরুণদের কণ্ঠস্বর, ভাবনা ও প্রতিভাকে সামনে নিয়ে আসি।',
      studioTagline: 'যুক্ত থাকুন, অনুপ্রাণিত হোন।',
      connectLabel: 'অফিশিয়াল চ্যানেলসমূহ',
      pillars: [
        {
          icon: Tv,
          title: 'লাইভ টিভি ও আর্কাইভ',
          desc: 'ক্যাম্পাসের অনুষ্ঠান ও সরাসরি সম্প্রচার',
        },
        {
          icon: Newspaper,
          title: 'ক্যাম্পাস সংবাদ ও গল্প',
          desc: 'শিক্ষার্থীদের খবর, ফিচার ও ইভেন্ট আপডেট',
        },
        {
          icon: Radio,
          title: 'বিশেষ অনুষ্ঠান ও রেডিও',
          desc: 'তরুণদের প্রতিভা ও সৃজনশীল প্রোগ্রাম',
        },
      ],
      mission: 'আমাদের লক্ষ্য',
      missionText:
        'শিক্ষার্থীদের সঠিক তথ্য ও সৃজনশীল গল্প তুলে ধরে একটি সচেতন প্রজন্ম গড়ে তোলা।',
      vision: 'আমাদের দৃষ্টিভঙ্গি',
      visionText:
        'শিক্ষা ও তরুণদের কণ্ঠস্বর হিসেবে দেশের অন্যতম অগ্রণী ডিজিটাল মিডিয়া প্ল্যাটফর্ম হওয়া।',
      values: 'আমাদের মূল্যবোধ',
      valuesText:
        'সততা, সৃজনশীলতা, স্বচ্ছতা এবং শিক্ষার্থীদের প্রতি দায়বদ্ধতা।',
    },
    en: {
      eyebrow: 'Student-Driven Media Platform',
      title: 'About Campus TV',
      lead: "Campus TV is a student-driven media platform that captures stories, creativity, and campus vibes. From exclusive programs to vibrant events, we spotlight the voice, vision, and talent of today's youth. Tune in, be inspired!",
      studioTagline: 'Tune in, be inspired.',
      connectLabel: 'Official Channels',
      pillars: [
        {
          icon: Tv,
          title: 'Live Broadcast & Archive',
          desc: 'Live university coverage and on-demand streams',
        },
        {
          icon: Newspaper,
          title: 'Campus News & Stories',
          desc: 'Student journalism, features, and event updates',
        },
        {
          icon: Radio,
          title: 'Exclusive Programs & Radio',
          desc: 'Youth voices, creative shows, and campus vibes',
        },
      ],
      mission: 'Our Mission',
      missionText:
        'To empower students with reliable information and spotlight youth creativity.',
      vision: 'Our Vision',
      visionText:
        'To stand as a leading student-led digital broadcast and news platform.',
      values: 'Our Values',
      valuesText:
        'Honesty, creativity, transparency, and commitment to students.',
    },
  };

  const socialChannels = [
    {
      name: 'YouTube',
      href: 'https://www.youtube.com/@CampusTVofficial',
      icon: FaYoutube,
      hoverCls: 'hover:text-red-400',
    },
    {
      name: 'Facebook',
      href: 'https://www.facebook.com/www.campustv.ac/',
      icon: FaFacebook,
      hoverCls: 'hover:text-blue-400',
    },
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/campustv.ac',
      icon: FaInstagram,
      hoverCls: 'hover:text-pink-400',
    },
    {
      name: 'TikTok',
      href: 'https://www.tiktok.com/@campustv.ac',
      icon: FaTiktok,
      hoverCls: 'hover:text-white',
    },
  ];

  const content = aboutContent[lang] || aboutContent.bn;
  const editorialCards = [
    { num: '01', icon: Target, title: content.mission, text: content.missionText },
    { num: '02', icon: Eye, title: content.vision, text: content.visionText },
    { num: '03', icon: Award, title: content.values, text: content.valuesText },
  ];

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-3.5">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-brandRed uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-brandRed" />
              {content.eyebrow}
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-tight">
              {content.title}
            </h1>
            <p className="text-base md:text-lg leading-[1.8] text-muted-foreground">
              {content.lead}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-muted-foreground">
              <a
                href="https://campustv.ac"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-brandRed transition-colors font-medium"
              >
                <Globe size={14} className="text-brandRed" />
                <span>campustv.ac</span>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 hover:text-brandRed transition-colors font-medium"
              >
                <Mail size={14} className="text-brandRed" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/live"
                className="inline-flex items-center gap-2 bg-brandRed hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors shadow-xs"
              >
                <Tv size={15} />
                <span>{lang === 'bn' ? 'লাইভ দেখুন' : 'Watch Live'}</span>
              </Link>
              <Link
                to="/news"
                className="inline-flex items-center gap-1.5 bg-muted/60 hover:bg-muted border border-border text-foreground px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>{lang === 'bn' ? 'সকল সংবাদ' : 'Browse News'}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Compact Studio & Channels Card */}
        <div className="lg:col-span-5 relative overflow-hidden bg-neutral-950 text-white border border-neutral-800 rounded-2xl p-6 flex flex-col gap-5">
          <div className="absolute -top-16 -right-16 w-44 h-44 bg-brandRed/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex items-center justify-between gap-3">
            <img
              src="/logo.png"
              alt="Campus TV"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[11px] font-medium text-neutral-400">
              {content.studioTagline}
            </span>
          </div>

          <div className="relative divide-y divide-white/10 border-y border-white/10">
            {content.pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="py-3 flex items-center gap-3"
                >
                  <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-brandRed shrink-0">
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-neutral-400 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              {content.connectLabel}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {socialChannels.map((ch) => {
                const Icon = ch.icon;
                return (
                  <a
                    key={ch.name}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 transition-colors ${ch.hoverCls}`}
                  >
                    <Icon size={14} />
                    <span>{ch.name}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {editorialCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.num}
              className="group bg-card border border-border rounded-xl p-5 shadow-xs hover:border-brandRed/40 hover:shadow-md transition-all flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold tracking-widest text-brandRed">
                  {card.num}
                </span>
                <Icon
                  size={17}
                  className="text-muted-foreground group-hover:text-brandRed transition-colors"
                />
              </div>
              <h3 className="text-base font-bold text-foreground mb-1.5">
                {card.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {card.text}
              </p>
              <div className="mt-auto pt-4">
                <div className="h-0.5 w-8 bg-brandRed/35 group-hover:w-14 group-hover:bg-brandRed transition-all duration-300 rounded-full" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Contact Section */}
      <div className="pb-2">
        <div className="mb-6 border-l-4 border-brandRed pl-3.5">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {lang === 'bn' ? 'যোগাযোগ করুন' : 'Contact Us'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === 'bn'
              ? 'আপনার মতামত, প্রশ্ন বা টিপস পাঠান।'
              : 'Send us your feedback, questions, or tips.'}
          </p>
        </div>

        {status === 'success' && (
          <div className="mb-6 flex items-start gap-3 bg-green-50 dark:bg-green-950/30 border border-green-300 dark:border-green-800 text-green-800 dark:text-green-300 rounded-xl px-4 py-3 text-sm font-semibold">
            <CheckCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>
              {lang === 'bn'
                ? 'বার্তা পাঠানো হয়েছে! আমরা শীঘ্রই যোগাযোগ করব।'
                : "Message sent! We'll get back to you within 24–48 hours."}
            </span>
          </div>
        )}

        {status === 'error' && serverError && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-semibold">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Contact Form */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-5">
              {lang === 'bn' ? 'বার্তা পাঠান' : 'Send a Message'}
            </h3>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              {/* Honeypot — visually hidden, real users never see or fill this */}
              <input
                type="text"
                name="company"
                value={form.company}
                onChange={change('company')}
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                style={{ display: 'none' }}
              />

              <Field
                label={lang === 'bn' ? 'নাম *' : 'Name *'}
                error={errors.name}
              >
                <input
                  type="text"
                  className={inputCls}
                  placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your name'}
                  value={form.name}
                  onChange={change('name')}
                  disabled={isLoading}
                  required
                />
              </Field>

              <Field
                label={lang === 'bn' ? 'ইমেইল *' : 'Email *'}
                error={errors.email}
              >
                <input
                  type="email"
                  className={inputCls}
                  placeholder={
                    lang === 'bn' ? 'আপনার ইমেইল' : 'you@example.com'
                  }
                  value={form.email}
                  onChange={change('email')}
                  disabled={isLoading}
                  required
                />
              </Field>

              <Field label={lang === 'bn' ? 'বিষয়' : 'Subject'}>
                <select
                  className={inputCls}
                  value={form.subject}
                  onChange={change('subject')}
                  disabled={isLoading}
                >
                  {SUBJECTS.map((s) => (
                    <option
                      key={s.value}
                      value={s.value}
                    >
                      {s.label[lang]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label={lang === 'bn' ? 'বার্তা *' : 'Message *'}
                error={errors.message}
              >
                <textarea
                  rows={5}
                  className={`${inputCls} resize-none`}
                  placeholder={
                    lang === 'bn'
                      ? 'আপনার বার্তা লিখুন...'
                      : 'Write your message here...'
                  }
                  value={form.message}
                  onChange={change('message')}
                  disabled={isLoading}
                  maxLength={2000}
                  required
                />
                <p className="text-right text-[11px] text-muted-foreground">
                  {form.message.length}/2000
                </p>
              </Field>

              <button
                type="submit"
                disabled={isLoading}
                className="min-h-11 flex items-center justify-center gap-2 bg-brandRed hover:bg-red-700 active:scale-[0.99] text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader size="sm" /> : <Send size={16} />}
                {lang === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Info & Map */}
          <div className="flex flex-col gap-6">
            {/* Contact info card */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col gap-5">
              <h3 className="text-lg font-bold text-foreground">
                {lang === 'bn' ? 'যোগাযোগের তথ্য' : 'Contact Info'}
              </h3>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-brandRed/10 text-brandRed">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">
                    {lang === 'bn' ? 'ইমেইল' : 'Email'}
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-sm font-semibold text-foreground hover:text-brandRed transition break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {lang === 'bn'
                      ? '২৪–৪৮ ঘন্টার মধ্যে উত্তর দেওয়া হয়'
                      : 'We respond within 24–48 hours'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-brandRed/10 text-brandRed">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">
                    {lang === 'bn' ? 'অবস্থান' : 'Location'}
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Campus TV Official
                  </p>
                  <a
                    href={MAPS_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold bg-card border border-border hover:border-brandRed hover:text-brandRed text-foreground px-3 py-1.5 rounded-lg transition"
                  >
                    <ExternalLink size={12} />
                    {lang === 'bn' ? 'দিকনির্দেশনা পান' : 'Get Directions'}
                  </a>
                </div>
              </div>
            </div>

            <MapCard lang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}
