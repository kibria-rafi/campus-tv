import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogOut,
  Send,
  Trash2,
  Edit3,
  X,
  FileText,
  Radio,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Inbox,
  Upload,
  Loader2,
  ExternalLink,
  Search,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Link2,
  RemoveFormatting,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
} from 'lucide-react';
import Loader from '../components/ui/Loader';
import AdminMessages from '../components/AdminMessages';
import { API_BASE } from '../config/api';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  getCategoryLabel,
  formatDate,
} from '../utils/categories';
import { usePageMeta } from '../hooks/usePageMeta';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const inputCls =
  'w-full rounded-lg border border-border bg-muted/40 focus:bg-background text-foreground px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brandRed placeholder:text-muted-foreground transition disabled:opacity-50';

function ToolBtn({ onClick, title, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault(); // keep editor focus
        onClick();
      }}
      title={title}
      aria-label={title}
      className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md hover:bg-card border border-transparent hover:border-border text-foreground/80 hover:text-foreground active:scale-95 transition-all select-none shrink-0"
    >
      {children}
    </button>
  );
}

function RichEditor({
  initialValue = '',
  onChange,
  placeholder = 'Write here...',
  invalid = false,
}) {
  const editorRef = useRef(null);
  const [wordCount, setWordCount] = useState(() => {
    const plain = (initialValue || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return plain ? plain.split(' ').length : 0;
  });

  // Populate once on mount; key prop on parent handles re-init when editing id changes
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialValue;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateHtml = (html) => {
    const plain = (html || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    setWordCount(plain ? plain.split(' ').length : 0);
    onChange(html);
  };

  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    if (editorRef.current) updateHtml(editorRef.current.innerHTML);
  };

  const handleLink = () => {
    const url = window.prompt('Enter link URL (https://...):');
    if (url && url.trim()) exec('createLink', url.trim());
  };

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-colors bg-background ${
        invalid
          ? 'border-red-500 ring-1 ring-red-500/30'
          : 'border-border focus-within:border-brandRed focus-within:ring-2 focus-within:ring-brandRed/20'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 border-b border-border bg-muted/50 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-0.5 shrink-0">
          <ToolBtn onClick={() => exec('bold')} title="Bold">
            <Bold size={15} />
          </ToolBtn>
          <ToolBtn onClick={() => exec('italic')} title="Italic">
            <Italic size={15} />
          </ToolBtn>
          <ToolBtn onClick={() => exec('underline')} title="Underline">
            <Underline size={15} />
          </ToolBtn>
          <span className="w-px h-4 bg-border mx-1 shrink-0" />
          <ToolBtn
            onClick={() => exec('insertUnorderedList')}
            title="Bullet list"
          >
            <List size={15} />
          </ToolBtn>
          <ToolBtn
            onClick={() => exec('insertOrderedList')}
            title="Numbered list"
          >
            <ListOrdered size={15} />
          </ToolBtn>
          <span className="w-px h-4 bg-border mx-1 shrink-0" />
          <ToolBtn
            onClick={() => exec('formatBlock', 'blockquote')}
            title="Blockquote"
          >
            <Quote size={15} />
          </ToolBtn>
          <ToolBtn onClick={handleLink} title="Insert link">
            <Link2 size={15} />
          </ToolBtn>
          <span className="w-px h-4 bg-border mx-1 shrink-0" />
          <ToolBtn
            onClick={() => exec('removeFormat')}
            title="Clear formatting"
          >
            <RemoveFormatting size={15} />
          </ToolBtn>
        </div>

        <span className="text-[11px] font-medium text-muted-foreground pr-1.5 whitespace-nowrap shrink-0">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => updateHtml(e.currentTarget.innerHTML)}
        data-placeholder={placeholder}
        className="bn-editor-area min-h-[170px] sm:min-h-[210px] p-3.5 sm:p-4 outline-none text-base sm:text-[15px] text-foreground bg-background leading-relaxed"
      />
    </div>
  );
}

function FieldError({ children }) {
  if (!children) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-red-500 flex items-start gap-1.5">
      <AlertCircle size={13} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

const emptyForm = {
  titleBn: '',
  titleEn: '',
  subtitleBn: '',
  subtitleEn: '',
  descBn: '',
  descEn: '',
  image: '',
  secondaryImage: '',
  imageCaption: '',
  reporterName: '',
  catBn: 'শিক্ষা',
  catEn: 'Education',
  categories: [],
};

export default function AdminDashboard() {
  usePageMeta({
    title: 'Admin Studio',
    path: '/dashboard',
    robots: 'noindex, nofollow',
  });

  const [news, setNews] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [allNews, setAllNews] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState('news'); // 'news' | 'stream' | 'messages' | 'security'
  const [composerLang, setComposerLang] = useState('bn'); // 'bn' | 'en'
  const [mobileNewsView, setMobileNewsView] = useState('compose'); // 'compose' | 'manage'
  const [unreadCount, setUnreadCount] = useState(0);

  // Content Manager filters & safe delete state
  const [newsSearch, setNewsSearch] = useState('');
  const [newsCategoryFilter, setNewsCategoryFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Stream Settings tab state
  const [streamForm, setStreamForm] = useState({
    primaryM3u8: '',
    backupM3u8: '',
  });
  const [streamSaving, setStreamSaving] = useState(false);
  const [streamMsg, setStreamMsg] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [publishMsg, setPublishMsg] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Change-password form state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const navigate = useNavigate();
  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  }, [navigate]);

  // Live preview URL for newly selected image file
  const localPreviewUrl = useMemo(() => {
    if (!imageFile) return null;
    return URL.createObjectURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const coverPreviewSrc = localPreviewUrl || news.image || '';

  const fetchUnreadCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const res = await fetch(`${API_BASE}/api/admin/messages/unread-count`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.count ?? data.unreadCount ?? 0);
      } else if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
      }
    } catch (err) {
      console.error('[AdminDashboard] Failed to fetch unread count:', err);
    }
  }, [handleUnauthorized]);

  const fetchStreamSettings = useCallback(async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const res = await fetch(`${API_BASE}/api/admin/stream-settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStreamForm({
          primaryM3u8: data.primaryM3u8 || '',
          backupM3u8: data.backupM3u8 || '',
        });
      } else if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
      }
    } catch (err) {
      console.error('Failed to load stream settings:', err);
    }
  }, [handleUnauthorized]);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/news`);
      const data = await res.json();
      setAllNews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      handleUnauthorized();
      return;
    }
    fetchNews();
    fetchUnreadCount();
    fetchStreamSettings();
    const interval = setInterval(fetchUnreadCount, 45_000);
    return () => clearInterval(interval);
  }, [fetchNews, fetchUnreadCount, fetchStreamSettings, handleUnauthorized]);

  const handleSaveStreamSettings = async (e) => {
    e.preventDefault();
    setStreamSaving(true);
    setStreamMsg(null);
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        handleUnauthorized();
        return;
      }
      const res = await fetch(`${API_BASE}/api/admin/stream-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          primaryM3u8: streamForm.primaryM3u8.trim(),
          backupM3u8: streamForm.backupM3u8.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStreamMsg({
          type: 'success',
          text: 'Stream settings saved successfully.',
        });
        setStreamForm({
          primaryM3u8: data.primaryM3u8 ?? data.settings?.primaryM3u8 ?? '',
          backupM3u8: data.backupM3u8 ?? data.settings?.backupM3u8 ?? '',
        });
      } else if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
      } else {
        setStreamMsg({
          type: 'error',
          text: data.error || 'Failed to save settings.',
        });
      }
    } catch {
      setStreamMsg({
        type: 'error',
        text: 'Network error — could not reach the server.',
      });
    } finally {
      setStreamSaving(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'stream') fetchStreamSettings();
    if (tab === 'messages') fetchUnreadCount();
    if (tab !== 'security') {
      setPwMsg(null);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNews(emptyForm);
    setImageFile(null);
    setValidationError(null);
    setFieldErrors({});
    setPublishMsg(null);
  };

  const isRichEmpty = (html) => {
    if (!html) return true;
    return html.replace(/<[^>]*>/g, '').trim() === '';
  };

  const clearFieldError = (...fields) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      fields.forEach((field) => {
        delete next[field];
      });
      return next;
    });
  };

  const validatePublishForm = () => {
    const errors = {};
    const titleBn = news.titleBn.trim();
    const titleEn = news.titleEn.trim();
    const hasBnTitle = titleBn !== '';
    const hasEnTitle = titleEn !== '';
    const hasBnBody = !isRichEmpty(news.descBn);
    const hasEnBody = !isRichEmpty(news.descEn);

    if (!hasBnTitle && !hasEnTitle) {
      errors.title = 'Title is required. অন্তত একটি ভাষায় শিরোনাম লিখুন।';
    }

    if (!hasBnBody && !hasEnBody) {
      errors.description =
        'Description is required. অন্তত একটি ভাষায় বিবরণ লিখুন।';
    }

    if (hasBnTitle && !hasBnBody) {
      errors.descBn = 'বাংলা শিরোনাম আছে কিন্তু বাংলা বিবরণ নেই।';
    }

    if (!hasBnTitle && hasBnBody) {
      errors.title = 'বাংলা বিবরণ আছে কিন্তু বাংলা শিরোনাম নেই।';
    }

    if (hasEnTitle && !hasEnBody) {
      errors.descEn = 'English title given but English article body is missing.';
    }

    if (!hasEnTitle && hasEnBody) {
      errors.title = 'English article body given but English title is missing.';
    }

    if (!imageFile && !news.image) {
      errors.image = 'Cover image is required.';
    } else if (imageFile && !ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      errors.image = 'Unsupported image format. Use JPG, JPEG, PNG, or WEBP.';
    }

    if (!news.catEn || !news.catBn) {
      errors.category = 'Category is required.';
    }

    return { errors, titleBn, titleEn };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPublishing) return;
    setValidationError(null);
    setFieldErrors({});

    const { errors, titleBn, titleEn } = validatePublishForm();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setValidationError('Please fix the highlighted required fields.');
      // Auto-switch composer tab to whichever language has an error
      if (errors.descEn && !errors.descBn) setComposerLang('en');
      else if (errors.descBn && !errors.descEn) setComposerLang('bn');
      return;
    }

    const payload = new FormData();
    payload.append('title', JSON.stringify({ bn: titleBn, en: titleEn }));
    payload.append(
      'subtitle',
      JSON.stringify({ bn: news.subtitleBn || '', en: news.subtitleEn || '' })
    );
    payload.append(
      'description',
      JSON.stringify({ bn: news.descBn || '', en: news.descEn || '' })
    );
    payload.append(
      'category',
      JSON.stringify({
        bn: news.catBn || 'সাধারণ',
        en: news.catEn || 'General',
      })
    );
    payload.append('categories', JSON.stringify(news.categories || []));
    payload.append('secondaryImage', news.secondaryImage || '');
    payload.append('imageCaption', news.imageCaption || '');
    payload.append('reporterName', news.reporterName || '');
    payload.append('videoUrl', '');
    payload.append('isLive', 'false');

    if (imageFile) {
      payload.append('image', imageFile);
    } else if (news.image) {
      payload.append('image', news.image);
    }

    const url = editingId
      ? `${API_BASE}/api/news/${editingId}`
      : `${API_BASE}/api/news`;

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        handleUnauthorized();
        return;
      }
      setIsPublishing(true);
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      if (res.ok) {
        const wasEditing = Boolean(editingId);
        setEditingId(null);
        setNews(emptyForm);
        setImageFile(null);
        setValidationError(null);
        setFieldErrors({});
        setPublishMsg({
          type: 'success',
          text: wasEditing
            ? 'Article updated successfully.'
            : 'Article published successfully.',
        });
        setTimeout(() => setPublishMsg(null), 4000);
        fetchNews();
      } else if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
      } else {
        const errData = await res.json().catch(() => ({}));
        setPublishMsg({
          type: 'error',
          text: errData.error || 'পাবলিশ করতে সমস্যা হয়েছে।',
        });
      }
    } catch {
      setPublishMsg({ type: 'error', text: 'সার্ভার কানেকশনে সমস্যা!' });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditArticle = (item) => {
    setEditingId(item._id);
    setImageFile(null);
    setValidationError(null);
    setFieldErrors({});
    setPublishMsg(null);
    setConfirmDeleteId(null);
    setNews({
      titleBn: item.title?.bn || '',
      titleEn: item.title?.en || '',
      subtitleBn: item.subtitle?.bn || '',
      subtitleEn: item.subtitle?.en || '',
      descBn: item.description?.bn || '',
      descEn: item.description?.en || '',
      image: item.image || '',
      secondaryImage: item.secondaryImage || '',
      imageCaption: item.imageCaption || '',
      reporterName: item.reporterName || '',
      catEn: item.category?.en || 'Education',
      catBn: item.category?.bn || 'শিক্ষা',
      categories: item.categories || [],
    });
    setComposerLang(item.title?.bn ? 'bn' : 'en');
    setMobileNewsView('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteArticle = async (id) => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      handleUnauthorized();
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/news/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        if (editingId === id) cancelEdit();
        fetchNews();
      } else if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
      } else {
        setPublishMsg({ type: 'error', text: 'ডিলিট করতে সমস্যা হয়েছে।' });
      }
    } catch {
      setPublishMsg({ type: 'error', text: 'Network error while deleting.' });
    }
  };

  const filteredNews = useMemo(() => {
    const q = newsSearch.trim().toLowerCase();
    return allNews.filter((item) => {
      if (newsCategoryFilter) {
        const inCats = (item.categories || []).includes(newsCategoryFilter);
        const matchesPrimary =
          (item.category?.en || '').toLowerCase() ===
          newsCategoryFilter.toLowerCase();
        if (!inCats && !matchesPrimary) return false;
      }
      if (!q) return true;
      const hay = `${item.title?.bn || ''} ${item.title?.en || ''} ${item.reporterName || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allNews, newsSearch, newsCategoryFilter]);

  const bnReady = news.titleBn.trim() !== '' && !isRichEmpty(news.descBn);
  const enReady = news.titleEn.trim() !== '' && !isRichEmpty(news.descEn);
  const hasLiveStreamConfigured = Boolean(streamForm.primaryM3u8.trim());

  const pwChecks = {
    length: pwForm.newPassword.length >= 8,
    match:
      pwForm.newPassword.length > 0 &&
      pwForm.newPassword === pwForm.confirmPassword,
    different:
      pwForm.newPassword.length > 0 &&
      pwForm.newPassword !== pwForm.currentPassword,
  };

  const tabs = [
    { id: 'news', label: 'Articles', icon: FileText },
    { id: 'stream', label: 'Stream', icon: Radio },
    { id: 'messages', label: 'Inbox', icon: Inbox, badge: unreadCount },
    { id: 'security', label: 'Security', icon: KeyRound },
  ];

  return (
    <div className="max-w-7xl mx-auto py-2 sm:py-4 space-y-5 sm:space-y-6 font-sans text-foreground">
      {/* Studio Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 bg-card p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/logo.png"
            alt="Campus TV"
            className="h-7 sm:h-8 w-auto object-contain shrink-0"
          />
          <div className="h-5 w-px bg-border hidden sm:block" />
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-foreground leading-tight truncate">
              Editorial Studio
            </h1>
            <p className="text-[11px] sm:text-xs text-muted-foreground hidden sm:block">
              Publish news, control live broadcast, and manage messages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/"
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-border bg-muted/40 hover:bg-muted text-xs sm:text-sm font-semibold text-foreground transition-colors"
          >
            <ExternalLink size={14} />
            <span className="hidden xs:inline sm:inline">View Site</span>
          </Link>
          <button
            type="button"
            onClick={handleUnauthorized}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg border border-border bg-card hover:border-brandRed hover:text-brandRed text-xs sm:text-sm font-semibold text-foreground active:scale-95 transition-all"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Compact Mobile-Friendly KPI Strip */}
      <section className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            handleTabChange('news');
            setMobileNewsView('manage');
          }}
          className="text-left bg-card border border-border hover:border-brandRed/40 rounded-xl p-3 sm:p-4 transition-colors"
        >
          <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
            Published
          </p>
          <p className="text-xl sm:text-2xl font-bold text-foreground mt-0.5 tabular-nums">
            {allNews.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('stream')}
          className="text-left bg-card border border-border hover:border-brandRed/40 rounded-xl p-3 sm:p-4 transition-colors"
        >
          <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
            Live Stream
          </p>
          <div className="flex items-center gap-1.5 mt-1 sm:mt-1.5">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                hasLiveStreamConfigured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="text-xs sm:text-sm font-bold text-foreground truncate">
              {hasLiveStreamConfigured ? 'Configured' : 'Archive'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('messages')}
          className="text-left bg-card border border-border hover:border-brandRed/40 rounded-xl p-3 sm:p-4 transition-colors"
        >
          <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
            Unread Inbox
          </p>
          <p
            className={`text-xl sm:text-2xl font-bold mt-0.5 tabular-nums ${
              unreadCount > 0 ? 'text-brandRed' : 'text-foreground'
            }`}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </p>
        </button>
      </section>

      {/* Modern Navigation Tabs */}
      <nav
        aria-label="Admin sections"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-border"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-brandRed text-brandRed font-bold'
                  : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold rounded-full bg-brandRed text-white leading-none">
                  {tab.badge > 99 ? '99+' : tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── ARTICLES TAB ────────────────────────────────────────────────── */}
      {activeTab === 'news' && (
        <div className="space-y-4">
          {/* Mobile Sub-View Switcher (Compose vs Manage) */}
          <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted border border-border">
            <button
              type="button"
              onClick={() => setMobileNewsView('compose')}
              className={`min-h-10 inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                mobileNewsView === 'compose'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground'
              }`}
            >
              {editingId ? <Edit3 size={14} /> : <Plus size={15} />}
              <span>{editingId ? 'Edit Story' : 'Write Story'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileNewsView('manage')}
              className={`min-h-10 inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                mobileNewsView === 'manage'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground'
              }`}
            >
              <FileText size={14} />
              <span>Published ({allNews.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Composer Panel */}
            <div
              className={`lg:col-span-7 xl:col-span-8 ${
                mobileNewsView === 'manage' ? 'hidden lg:block' : 'block'
              }`}
            >
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                {/* Composer Header */}
                <div className="px-4 sm:px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-muted/30">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                        editingId
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-brandRed/10 text-brandRed'
                      }`}
                    >
                      {editingId ? <Edit3 size={16} /> : <Send size={16} />}
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-foreground leading-tight">
                        {editingId ? 'Editing Published Article' : 'New Article'}
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        Publish in Bengali, English, or both languages
                      </p>
                    </div>
                  </div>

                  {editingId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
                    >
                      <X size={14} />
                      <span>Cancel Edit</span>
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="p-4 sm:p-6 space-y-5"
                >
                  {/* Bilingual Switcher */}
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
                      <button
                        type="button"
                        onClick={() => setComposerLang('bn')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                          composerLang === 'bn'
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <span>বাংলা</span>
                        {bnReady && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            title="Bengali content ready"
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setComposerLang('en')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                          composerLang === 'en'
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <span>English</span>
                        {enReady && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            title="English content ready"
                          />
                        )}
                      </button>
                    </div>

                    <span className="text-[11px] text-muted-foreground hidden sm:inline">
                      Switch tabs to edit the other language
                    </span>
                  </div>

                  {/* Bengali Inputs (kept mounted so RichEditor preserves content) */}
                  <div className={composerLang === 'bn' ? 'space-y-4' : 'hidden'}>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        শিরোনাম (বাংলা)
                      </label>
                      <input
                        type="text"
                        placeholder="সংবাদের শিরোনাম লিখুন..."
                        className={`${inputCls} font-bold text-base sm:text-lg ${
                          fieldErrors.title ? 'border-red-500' : ''
                        }`}
                        value={news.titleBn}
                        onChange={(e) => {
                          clearFieldError('title');
                          setNews({ ...news, titleBn: e.target.value });
                        }}
                      />
                      <FieldError>{fieldErrors.title}</FieldError>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        সাবটাইটেল / সংক্ষিপ্ত সারসংক্ষেপ (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        placeholder="সংবাদের মূল সারসংক্ষেপ লিখুন..."
                        className={inputCls}
                        value={news.subtitleBn}
                        onChange={(e) =>
                          setNews({ ...news, subtitleBn: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        বিস্তারিত সংবাদ (বাংলা)
                      </label>
                      <RichEditor
                        key={`bn-${editingId || 'new'}`}
                        initialValue={news.descBn}
                        onChange={(val) => {
                          clearFieldError('description', 'descBn');
                          setNews((prev) => ({ ...prev, descBn: val }));
                        }}
                        placeholder="বিস্তারিত বর্ণনা লিখুন..."
                        invalid={
                          !!fieldErrors.description || !!fieldErrors.descBn
                        }
                      />
                      <FieldError>
                        {fieldErrors.descBn || fieldErrors.description}
                      </FieldError>
                    </div>
                  </div>

                  {/* English Inputs (kept mounted so RichEditor preserves content) */}
                  <div className={composerLang === 'en' ? 'space-y-4' : 'hidden'}>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        Headline (English)
                      </label>
                      <input
                        type="text"
                        placeholder="Write article headline..."
                        className={`${inputCls} font-bold text-base sm:text-lg ${
                          fieldErrors.title ? 'border-red-500' : ''
                        }`}
                        value={news.titleEn}
                        onChange={(e) => {
                          clearFieldError('title');
                          setNews({ ...news, titleEn: e.target.value });
                        }}
                      />
                      <FieldError>{fieldErrors.title}</FieldError>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        Standfirst / Subtitle (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Short editorial deck or summary..."
                        className={inputCls}
                        value={news.subtitleEn}
                        onChange={(e) =>
                          setNews({ ...news, subtitleEn: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                        Article Body (English)
                      </label>
                      <RichEditor
                        key={`en-${editingId || 'new'}`}
                        initialValue={news.descEn}
                        onChange={(val) => {
                          clearFieldError('description', 'descEn');
                          setNews((prev) => ({ ...prev, descEn: val }));
                        }}
                        placeholder="Write article body in English..."
                        invalid={
                          !!fieldErrors.description || !!fieldErrors.descEn
                        }
                      />
                      <FieldError>
                        {fieldErrors.descEn || fieldErrors.description}
                      </FieldError>
                    </div>
                  </div>

                  {/* Media Section with Live Preview */}
                  <div className="pt-4 border-t border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <ImageIcon size={13} />
                        <span>Cover Media</span>
                      </h3>
                      {imageFile && (
                        <button
                          type="button"
                          onClick={() => setImageFile(null)}
                          className="text-xs font-semibold text-brandRed hover:underline"
                        >
                          Remove selected file
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                      <div className="sm:col-span-6">
                        <label
                          className={`group relative flex flex-col items-center justify-center aspect-video w-full cursor-pointer rounded-xl border-2 border-dashed overflow-hidden transition-colors ${
                            fieldErrors.image
                              ? 'border-red-500 bg-red-500/5'
                              : coverPreviewSrc
                                ? 'border-border bg-muted'
                                : 'border-border bg-muted/40 hover:border-brandRed hover:bg-muted/70'
                          }`}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            aria-label="Upload news image"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setImageFile(file);
                              clearFieldError('image');
                              if (
                                file &&
                                !ALLOWED_IMAGE_TYPES.includes(file.type)
                              ) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  image:
                                    'Unsupported image format. Use JPG, JPEG, PNG, or WEBP.',
                                }));
                              }
                            }}
                          />

                          {coverPreviewSrc ? (
                            <>
                              <img
                                src={coverPreviewSrc}
                                alt="Cover preview"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-semibold">
                                  <Upload size={13} />
                                  Change Photo
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="p-4 text-center space-y-1.5">
                              <div className="h-10 w-10 rounded-full bg-card border border-border flex items-center justify-center mx-auto text-brandRed">
                                <Upload size={18} />
                              </div>
                              <p className="text-xs sm:text-sm font-semibold text-foreground">
                                Tap to upload cover photo
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                JPG, PNG, or WEBP (16:9 recommended)
                              </p>
                            </div>
                          )}
                        </label>
                        <FieldError>{fieldErrors.image}</FieldError>
                      </div>

                      <div className="sm:col-span-6 space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground mb-1">
                            Photo Caption (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="Photo credit or caption..."
                            className={inputCls}
                            value={news.imageCaption}
                            onChange={(e) =>
                              setNews({ ...news, imageCaption: e.target.value })
                            }
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground mb-1">
                            Secondary Image URL (Optional)
                          </label>
                          <input
                            type="url"
                            placeholder="https://..."
                            className={inputCls}
                            value={news.secondaryImage}
                            onChange={(e) =>
                              setNews({
                                ...news,
                                secondaryImage: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Metadata: Reporter, Primary Category, Tags */}
                  <div className="pt-4 border-t border-border space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                          Reporter Name / প্রতিবেদক
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Campus TV Desk"
                          className={inputCls}
                          value={news.reporterName}
                          onChange={(e) =>
                            setNews({ ...news, reporterName: e.target.value })
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                          Primary Category / প্রধান বিভাগ
                        </label>
                        <select
                          className={`${inputCls} font-medium ${
                            fieldErrors.category ? 'border-red-500' : ''
                          }`}
                          value={news.catEn || 'Education'}
                          onChange={(e) => {
                            const selectedCat = e.target.value;
                            const bnLabel =
                              CATEGORY_LABELS[selectedCat]?.bn || '';
                            setNews({
                              ...news,
                              catEn: selectedCat,
                              catBn: bnLabel,
                            });
                            clearFieldError('category');
                          }}
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {CATEGORY_LABELS[cat]?.bn || cat} / {cat}
                            </option>
                          ))}
                        </select>
                        <FieldError>{fieldErrors.category}</FieldError>
                      </div>
                    </div>

                    {/* Multi-select Topic Tags */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">
                        Topic Tags / ট্যাগসমূহ (tap to toggle)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => {
                          const checked = (news.categories || []).includes(cat);
                          const label = CATEGORY_LABELS[cat]?.bn || cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                const current = news.categories || [];
                                setNews({
                                  ...news,
                                  categories: checked
                                    ? current.filter((c) => c !== cat)
                                    : [...current, cat],
                                });
                              }}
                              className={`h-8 px-3 rounded-full border text-xs font-semibold transition-all active:scale-95 ${
                                checked
                                  ? 'bg-brandRed text-white border-brandRed shadow-xs'
                                  : 'bg-muted/40 text-foreground border-border hover:border-brandRed'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Validation & Status Banners */}
                  {validationError && (
                    <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {publishMsg && (
                    <div
                      className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium ${
                        publishMsg.type === 'success'
                          ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                          : 'bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {publishMsg.type === 'success' ? (
                        <CheckCircle2 size={16} className="shrink-0" />
                      ) : (
                        <AlertCircle size={16} className="shrink-0" />
                      )}
                      <span>{publishMsg.text}</span>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={isPublishing}
                      className="min-h-11 flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brandRed hover:bg-red-700 active:scale-[0.99] text-white font-bold text-sm shadow-xs transition-all disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPublishing ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : editingId ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <Send size={15} />
                      )}
                      <span>
                        {isPublishing
                          ? 'Publishing...'
                          : editingId
                            ? 'Save Changes'
                            : 'Publish Article'}
                      </span>
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="min-h-11 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground font-semibold text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Manage Content Rail */}
            <div
              className={`lg:col-span-5 xl:col-span-4 ${
                mobileNewsView === 'compose' ? 'hidden lg:block' : 'block'
              }`}
            >
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden flex flex-col lg:max-h-[880px]">
                <div className="p-4 border-b border-border bg-muted/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-foreground">
                      Published Articles ({filteredNews.length})
                    </h2>
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                      />
                      <input
                        type="text"
                        value={newsSearch}
                        onChange={(e) => setNewsSearch(e.target.value)}
                        placeholder="Search articles..."
                        className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-2 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brandRed"
                      />
                    </div>
                    <select
                      value={newsCategoryFilter}
                      onChange={(e) => setNewsCategoryFilter(e.target.value)}
                      aria-label="Filter by category"
                      className="rounded-lg border border-border bg-background px-2.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-brandRed"
                    >
                      <option value="">All</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]?.en || c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-y-auto divide-y divide-border flex-1 custom-scrollbar">
                  {filteredNews.length === 0 ? (
                    <div className="p-10 text-center text-xs text-muted-foreground">
                      No articles match your filter.
                    </div>
                  ) : (
                    filteredNews.map((item) => {
                      const isEditingThis = editingId === item._id;
                      const isConfirming = confirmDeleteId === item._id;
                      const displayTitle =
                        item.title?.bn || item.title?.en || 'Untitled';
                      const catLabel = getCategoryLabel(item.category, 'bn');

                      return (
                        <div
                          key={item._id}
                          className={`p-3.5 transition-colors ${
                            isEditingThis
                              ? 'bg-amber-500/10'
                              : 'hover:bg-muted/40'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={item.image || '/logo.png'}
                              className="w-20 aspect-16/10 object-cover rounded-lg bg-muted border border-border/50 shrink-0"
                              alt=""
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.src = '/logo.png';
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-foreground line-clamp-2 leading-snug">
                                {displayTitle}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground mt-1">
                                {catLabel && (
                                  <span className="font-semibold text-brandRed">
                                    {catLabel}
                                  </span>
                                )}
                                {catLabel && item.createdAt && (
                                  <span className="opacity-50">·</span>
                                )}
                                {item.createdAt && (
                                  <span>{formatDate(item.createdAt, 'en')}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Row Actions */}
                          <div className="mt-2.5 flex items-center justify-end gap-1.5">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(item._id)}
                                  className="h-8 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <Link
                                  to={`/news/${item._id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="View live article"
                                  className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  <ExternalLink size={12} />
                                  <span>View</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleEditArticle(item)}
                                  className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-border bg-card hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold text-foreground transition-colors"
                                >
                                  <Edit3 size={12} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item._id)}
                                  aria-label="Delete article"
                                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-border bg-card hover:border-red-500/40 hover:text-red-500 text-muted-foreground transition-colors"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STREAM CONTROL TAB ──────────────────────────────────────────── */}
      {activeTab === 'stream' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-brandRed/10 text-brandRed flex items-center justify-center">
                  <Radio size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Live Stream Control
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Configure HLS (.m3u8) stream sources for /live and homepage
                  </p>
                </div>
              </div>

              <Link
                to="/live"
                target="_blank"
                rel="noreferrer"
                className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-border bg-card hover:border-brandRed hover:text-brandRed text-xs font-semibold transition-colors"
              >
                <ExternalLink size={13} />
                <span>Preview /live</span>
              </Link>
            </div>

            <form
              onSubmit={handleSaveStreamSettings}
              className="p-5 sm:p-6 space-y-5"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-foreground">
                    Primary M3U8 URL <span className="text-brandRed">*</span>
                  </label>
                  {streamForm.primaryM3u8 && (
                    <button
                      type="button"
                      onClick={() =>
                        setStreamForm((f) => ({ ...f, primaryM3u8: '' }))
                      }
                      className="text-[11px] font-semibold text-muted-foreground hover:text-brandRed"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  placeholder="https://example.com/stream.m3u8"
                  className={`${inputCls} font-mono`}
                  value={streamForm.primaryM3u8}
                  onChange={(e) =>
                    setStreamForm((f) => ({ ...f, primaryM3u8: e.target.value }))
                  }
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-foreground">
                    Backup M3U8 URL{' '}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  {streamForm.backupM3u8 && (
                    <button
                      type="button"
                      onClick={() =>
                        setStreamForm((f) => ({ ...f, backupM3u8: '' }))
                      }
                      className="text-[11px] font-semibold text-muted-foreground hover:text-brandRed"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  placeholder="https://example.com/backup.m3u8"
                  className={`${inputCls} font-mono`}
                  value={streamForm.backupM3u8}
                  onChange={(e) =>
                    setStreamForm((f) => ({ ...f, backupM3u8: e.target.value }))
                  }
                />
              </div>

              <div className="rounded-xl bg-muted/50 border border-border p-4 text-xs text-muted-foreground space-y-1.5">
                <p className="font-bold text-foreground text-xs mb-1">
                  Automatic Failover Order
                </p>
                <p>1. Primary M3U8 — attempted first</p>
                <p>2. Backup M3U8 — used automatically if primary fails</p>
                <p>3. YouTube Archive — shown if both live streams are offline</p>
              </div>

              {streamMsg && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-xl text-xs sm:text-sm font-medium ${
                    streamMsg.type === 'success'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
                  }`}
                >
                  {streamMsg.type === 'success' ? (
                    <CheckCircle2 size={16} className="shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0" />
                  )}
                  <span>{streamMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={streamSaving}
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brandRed hover:bg-red-700 active:scale-[0.99] text-white font-bold text-sm shadow-xs transition-all disabled:opacity-60"
              >
                {streamSaving ? <Loader size="sm" /> : <Radio size={16} />}
                <span>Save Stream Settings</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── INBOX TAB ───────────────────────────────────────────────────── */}
      {activeTab === 'messages' && (
        <AdminMessages onUnreadRefresh={fetchUnreadCount} />
      )}

      {/* ── SECURITY TAB ────────────────────────────────────────────────── */}
      {activeTab === 'security' && (
        <div className="max-w-lg mx-auto">
          <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-brandRed/10 text-brandRed flex items-center justify-center">
                <KeyRound size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Account Security
                </h2>
                <p className="text-xs text-muted-foreground">
                  Update the administrator login password
                </p>
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwMsg(null);

                const { currentPassword, newPassword, confirmPassword } = pwForm;

                if (!currentPassword || !newPassword || !confirmPassword) {
                  setPwMsg({
                    type: 'error',
                    text: 'All three fields are required.',
                  });
                  return;
                }
                if (newPassword.length < 8) {
                  setPwMsg({
                    type: 'error',
                    text: 'New password must be at least 8 characters.',
                  });
                  return;
                }
                if (newPassword !== confirmPassword) {
                  setPwMsg({
                    type: 'error',
                    text: 'New password and confirm password do not match.',
                  });
                  return;
                }
                if (newPassword === currentPassword) {
                  setPwMsg({
                    type: 'error',
                    text: 'New password must differ from the current password.',
                  });
                  return;
                }

                setPwSubmitting(true);
                try {
                  const token = localStorage.getItem('adminToken');
                  let res;
                  try {
                    res = await fetch(`${API_BASE}/api/admin/change-password`, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                      },
                      body: JSON.stringify({ currentPassword, newPassword }),
                    });
                  } catch {
                    setPwMsg({
                      type: 'error',
                      text: 'Network error — could not reach the server.',
                    });
                    return;
                  }

                  let data = {};
                  try {
                    data = await res.json();
                  } catch {
                    // non-JSON body
                  }

                  if (res.ok) {
                    setPwMsg({
                      type: 'success',
                      text: 'Password updated successfully.',
                    });
                    setPwForm({
                      currentPassword: '',
                      newPassword: '',
                      confirmPassword: '',
                    });
                  } else if (res.status === 401 || res.status === 403) {
                    handleUnauthorized();
                  } else {
                    setPwMsg({
                      type: 'error',
                      text:
                        data.error || `Request failed (HTTP ${res.status}).`,
                    });
                  }
                } finally {
                  setPwSubmitting(false);
                }
              }}
              className="p-5 sm:p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPw.current ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    className={`${inputCls} pr-10`}
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({
                        ...f,
                        currentPassword: e.target.value,
                      }))
                    }
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPw((s) => ({ ...s, current: !s.current }))
                    }
                    aria-label="Toggle current password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPw.next ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    className={`${inputCls} pr-10`}
                    value={pwForm.newPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({ ...f, newPassword: e.target.value }))
                    }
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => ({ ...s, next: !s.next }))}
                    aria-label="Toggle new password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {showPw.next ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPw.confirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Repeat new password"
                    className={`${inputCls} pr-10`}
                    value={pwForm.confirmPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({
                        ...f,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPw((s) => ({ ...s, confirm: !s.confirm }))
                    }
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Live Requirements Checklist */}
              <div className="rounded-xl bg-muted/50 border border-border p-3.5 text-xs space-y-1.5">
                <p
                  className={`flex items-center gap-2 ${
                    pwChecks.length
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-muted-foreground'
                  }`}
                >
                  <CheckCircle2 size={13} />
                  <span>At least 8 characters</span>
                </p>
                <p
                  className={`flex items-center gap-2 ${
                    pwChecks.match
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-muted-foreground'
                  }`}
                >
                  <CheckCircle2 size={13} />
                  <span>Matches confirmation password</span>
                </p>
                <p
                  className={`flex items-center gap-2 ${
                    pwChecks.different
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-muted-foreground'
                  }`}
                >
                  <CheckCircle2 size={13} />
                  <span>Different from current password</span>
                </p>
              </div>

              {pwMsg && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-xl text-xs sm:text-sm font-medium ${
                    pwMsg.type === 'success'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
                  }`}
                >
                  {pwMsg.type === 'success' ? (
                    <CheckCircle2 size={16} className="shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0" />
                  )}
                  <span>{pwMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={pwSubmitting}
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brandRed hover:bg-red-700 active:scale-[0.99] text-white font-bold text-sm shadow-xs transition-all disabled:opacity-60"
              >
                {pwSubmitting ? <Loader size="sm" /> : <KeyRound size={16} />}
                <span>Update Password</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
