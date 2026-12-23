import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  Mail,
  MailOpen,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Inbox,
  Search,
  Reply,
  ChevronDown,
  X,
} from 'lucide-react';
import Loader from './ui/Loader';
import { API_BASE } from '../config/api';

const SUBJECT_META = {
  'news-tip': {
    label: 'News Tip',
    cls: 'bg-brandRed/10 text-brandRed border-brandRed/25',
  },
  advertising: {
    label: 'Advertising',
    cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
  },
  technical: {
    label: 'Technical',
    cls: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25',
  },
  general: {
    label: 'General',
    cls: 'bg-muted text-muted-foreground border-border',
  },
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminMessages({ onUnreadRefresh }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread'
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigate = useNavigate();

  const fetchMessages = useCallback(
    async (isLoadMore = false, targetPage = 1) => {
      try {
        if (isLoadMore) setLoadingMore(true);
        else setLoading(true);

        const token = localStorage.getItem('adminToken');
        const res = await fetch(
          `${API_BASE}/api/admin/messages?page=${targetPage}&limit=20`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (res.ok) {
          const data = await res.json();
          const fetchedMessages = Array.isArray(data?.messages)
            ? data.messages
            : Array.isArray(data)
              ? data
              : [];

          if (isLoadMore) {
            setMessages((prev) => [...(prev || []), ...fetchedMessages]);
          } else {
            setMessages(fetchedMessages);
          }
          setPage(data?.page || 1);
          setTotalPages(data?.totalPages || 1);
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('adminToken');
          navigate('/admin');
        } else {
          setNotice({
            type: 'error',
            text: `Failed to load messages (HTTP ${res.status}).`,
          });
        }
      } catch (err) {
        console.error('[AdminMessages] Failed to fetch messages:', err);
        setNotice({
          type: 'error',
          text: 'Network error — could not load messages.',
        });
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const markAsRead = useCallback(
    async (id) => {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE}/api/admin/messages/${id}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setMessages((prev) =>
            prev.map((m) => (m._id === id ? { ...m, isRead: true } : m))
          );
          onUnreadRefresh?.();
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('adminToken');
          navigate('/admin');
        }
      } catch {
        // silent — UI stays consistent
      }
    },
    [navigate, onUnreadRefresh]
  );

  const deleteMessage = useCallback(
    async (id) => {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE}/api/admin/messages/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setMessages((prev) => prev.filter((m) => m._id !== id));
          if (expandedId === id) setExpandedId(null);
          setConfirmDeleteId(null);
          onUnreadRefresh?.();
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('adminToken');
          navigate('/admin');
        } else {
          setNotice({ type: 'error', text: 'Failed to delete message.' });
        }
      } catch (err) {
        console.error('[AdminMessages] Failed to delete message:', err);
        setNotice({
          type: 'error',
          text: 'Network error — could not delete message.',
        });
      }
    },
    [expandedId, navigate, onUnreadRefresh]
  );

  const handleExpand = async (message) => {
    setConfirmDeleteId(null);
    if (expandedId === message._id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(message._id);
    if (!message.isRead) {
      await markAsRead(message._id);
    }
  };

  const handleRefresh = async () => {
    setNotice(null);
    await fetchMessages(false, 1);
    onUnreadRefresh?.();
  };

  const unreadLocalCount = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filterMode === 'unread' && m.isRead) return false;
      if (!q) return true;
      const hay = `${m.name || ''} ${m.email || ''} ${m.subject || ''} ${m.message || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [messages, filterMode, searchQuery]);

  if (loading && !loadingMore) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader size="md" className="text-brandRed" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
        {/* Toolbar Header */}
        <div className="p-4 sm:p-5 border-b border-border space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-brandRed/10 text-brandRed flex items-center justify-center shrink-0">
                <Inbox size={18} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight">
                  Contact Inbox
                </h2>
                <p className="text-xs text-muted-foreground">
                  {messages.length} total · {unreadLocalCount} unread
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    filterMode === 'all'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('unread')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    filterMode === 'unread'
                      ? 'bg-card text-brandRed shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Unread ({unreadLocalCount})
                </button>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh messages"
                aria-label="Refresh messages"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted active:scale-95 transition-all"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by sender, email, or message..."
              className="w-full rounded-lg border border-border bg-muted/40 focus:bg-background pl-9 pr-9 py-2 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brandRed transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Notice banner */}
        {notice && (
          <div
            className={`flex items-center gap-2 mx-4 mt-4 p-3 rounded-xl text-sm font-medium ${
              notice.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <AlertCircle size={16} className="shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Empty state */}
        {filteredMessages.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3 text-muted-foreground">
              <Mail size={22} />
            </div>
            <p className="text-sm font-bold text-foreground">
              {messages.length === 0
                ? 'No messages yet'
                : 'No matching messages'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {messages.length === 0
                ? 'Messages submitted via the contact form will appear here.'
                : 'Try clearing your search or switching back to All.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredMessages.map((m) => {
              const isExpanded = expandedId === m._id;
              const isConfirmingDelete = confirmDeleteId === m._id;
              const subj = SUBJECT_META[m.subject] || {
                label: m.subject || 'General',
                cls: 'bg-muted text-muted-foreground border-border',
              };

              return (
                <div
                  key={m._id}
                  className={`transition-colors ${!m.isRead ? 'bg-brandRed/[0.03]' : ''}`}
                >
                  {/* Summary Row */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleExpand(m)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleExpand(m);
                      }
                    }}
                    className="flex items-start gap-3 p-4 cursor-pointer hover:bg-muted/40 transition-colors"
                  >
                    <div
                      className={`mt-0.5 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                        m.isRead
                          ? 'bg-muted text-muted-foreground'
                          : 'bg-brandRed/10 text-brandRed'
                      }`}
                    >
                      {m.isRead ? <MailOpen size={16} /> : <Mail size={16} />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <p
                            className={`text-sm truncate ${
                              !m.isRead
                                ? 'font-bold text-foreground'
                                : 'font-semibold text-foreground/90'
                            }`}
                          >
                            {m.name}
                          </p>
                          {!m.isRead && (
                            <span className="h-2 w-2 rounded-full bg-brandRed shrink-0" />
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
                          {formatDate(m.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${subj.cls}`}
                        >
                          {subj.label}
                        </span>
                        <span className="text-xs text-muted-foreground truncate">
                          {m.email}
                        </span>
                      </div>

                      {!isExpanded && (
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1.5">
                          {m.message}
                        </p>
                      )}
                    </div>

                    <ChevronDown
                      size={16}
                      className={`text-muted-foreground shrink-0 mt-1 transition-transform duration-150 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </div>

                  {/* Expanded Body & Actions */}
                  {isExpanded && (
                    <div className="px-4 pb-4 sm:pl-16 space-y-3">
                      <div className="bg-muted/50 rounded-xl p-4 border border-border text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {m.message}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${subj.label} — Campus TV`)}`}
                            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-brandRed hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                          >
                            <Reply size={14} />
                            <span>Reply via Email</span>
                          </a>

                          {!m.isRead && (
                            <button
                              type="button"
                              onClick={() => markAsRead(m._id)}
                              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
                            >
                              <MailOpen size={14} />
                              <span>Mark Read</span>
                            </button>
                          )}
                        </div>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => deleteMessage(m._id)}
                              className="h-9 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-9 px-3 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(m._id)}
                            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-border bg-card hover:border-red-500/40 hover:text-red-500 text-xs font-semibold text-muted-foreground transition-colors"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {page < totalPages && (
              <div className="p-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => fetchMessages(true, page + 1)}
                  disabled={loadingMore}
                  className="h-10 px-5 rounded-lg bg-card border border-border hover:border-brandRed hover:text-brandRed text-foreground text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {loadingMore ? 'Loading...' : 'Load Older Messages'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
