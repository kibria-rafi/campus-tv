import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { API_BASE } from '../config/api';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Login({ lang }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginMsg, setLoginMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const isBn = lang === 'bn';

  usePageMeta({
    title: isBn ? 'অ্যাডমিন লগইন' : 'Admin Login',
    path: '/admin',
    robots: 'noindex, nofollow',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoginMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        navigate('/dashboard');
      } else {
        setLoginMsg({
          type: 'error',
          text: isBn ? 'ইউজারনেম বা পাসওয়ার্ড ভুল।' : 'Invalid username or password.',
        });
        setLoading(false);
      }
    } catch (err) {
      console.error('[Login] Error:', err);
      setLoginMsg({
        type: 'error',
        text: isBn ? 'সার্ভারের সাথে সংযোগ করা যায়নি।' : 'Server connection error.',
      });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 bg-card text-card-foreground p-6 sm:p-8 rounded-2xl shadow-sm border border-border">
      <div className="flex flex-col items-center mb-6">
        <img
          src="/logo.png"
          alt="Campus TV"
          className="h-9 w-auto object-contain mb-4"
        />
        <h2 className="text-2xl font-bold text-center text-foreground tracking-tight">
          {isBn ? 'অ্যাডমিন লগইন' : 'Admin Login'}
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          {isBn
            ? 'ক্যাম্পাস টিভি ড্যাশবোর্ডে প্রবেশ করুন'
            : 'Sign in to the Campus TV dashboard'}
        </p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1.5 text-foreground">
            {isBn ? 'ইউজারনেম' : 'Username'}
          </label>
          <input
            type="text"
            className="w-full border border-border bg-muted/40 focus:bg-background text-foreground placeholder:text-muted-foreground px-3.5 py-2.5 text-base sm:text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-brandRed transition"
            placeholder="admin"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1.5 text-foreground">
            {isBn ? 'পাসওয়ার্ড' : 'Password'}
          </label>
          <input
            type="password"
            className="w-full border border-border bg-muted/40 focus:bg-background text-foreground placeholder:text-muted-foreground px-3.5 py-2.5 text-base sm:text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-brandRed transition"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {loginMsg && (
          <div
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
              loginMsg.type === 'error'
                ? 'bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-green-500/10 border border-green-500/30 text-green-600'
            }`}
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{loginMsg.text}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className={`min-h-11 w-full bg-brandRed text-white font-semibold py-2.5 rounded-lg text-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-xs ${
            loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-red-700'
          }`}
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading
            ? isBn
              ? 'প্রবেশ করা হচ্ছে...'
              : 'Signing in...'
            : isBn
            ? 'প্রবেশ করুন'
            : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
