import React, { useState } from 'react';
import { isSupabaseConfigured, loginAdmin, resetAdminPassword } from '../utils/supabase';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, Loader2, KeyRound } from 'lucide-react';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onBackToStore: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  onBackToStore,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isResetMode, setIsResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Supabase is not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your deployment environment.'
      );
      return;
    }

    setLoading(true);

    try {
      if (isResetMode) {
        if (!email.trim()) {
          setErrorMsg('Please enter your administrator email address.');
          setLoading(false);
          return;
        }
        const res = await resetAdminPassword(email);
        if (res.success) {
          setSuccessMsg(res.message);
        } else {
          setErrorMsg(res.message);
        }
      } else {
        if (!email.trim() || !password) {
          setErrorMsg('Please enter both email and password.');
          setLoading(false);
          return;
        }

        const res = await loginAdmin(email, password);
        if (res.success) {
          onLoginSuccess();
        } else {
          setErrorMsg(res.error || 'Authentication failed. Please verify your credentials and administrator status.');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#DDD3C2] p-8 sm:p-10 rounded-sm shadow-xl space-y-6">
        {/* Brand & Security Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#171717] rounded-full mx-auto flex items-center justify-center text-[#F36A2E] shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <div className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
            Private Access
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] uppercase tracking-tight">
            Administrator Portal
          </h1>

          <p className="text-xs text-[#6B6356] font-sans">
            Restricted strictly to verified OUTFIT FEVER administrators.
          </p>
        </div>

        {/* Configuration Status Notice */}
        {!isSupabaseConfigured ? (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded text-xs text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px] text-amber-950">
              <KeyRound className="w-4 h-4 text-[#F36A2E]" />
              <span>Supabase Environment Pending</span>
            </div>
            <p className="leading-relaxed">
              To activate administrator authentication, configure your Supabase variables in your deployment settings:
            </p>
            <div className="bg-white/80 p-2 rounded font-mono text-[10px] text-neutral-800 border border-amber-200 overflow-x-auto space-y-0.5">
              <div>VITE_SUPABASE_URL=https://your-id.supabase.co</div>
              <div>VITE_SUPABASE_PUBLISHABLE_KEY=your-key</div>
            </div>
            <p className="text-[10px] text-amber-800">
              See <code>SUPABASE_SETUP.md</code> for step-by-step instructions on provisioning and registering the first admin.
            </p>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded text-[11px] text-emerald-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Supabase Auth Connected. Enter your registered credentials.</span>
          </div>
        )}

        {/* Feedback alerts */}
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                required
                disabled={!isSupabaseConfigured || loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB] disabled:opacity-60"
              />
            </div>
          </div>

          {!isResetMode && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                  Password
                </label>
                <button
                  type="button"
                  disabled={!isSupabaseConfigured || loading}
                  onClick={() => setIsResetMode(true)}
                  className="text-[11px] text-[#F36A2E] hover:underline cursor-pointer disabled:opacity-50"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="password"
                  required
                  disabled={!isSupabaseConfigured || loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB] disabled:opacity-60"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!isSupabaseConfigured || loading}
            className="w-full py-3 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-[0.2em] font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : isResetMode ? (
              <span>Dispatch Password Recovery Email</span>
            ) : (
              <>
                <span>Sign In to Admin Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {isResetMode && (
            <button
              type="button"
              onClick={() => {
                setIsResetMode(false);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="w-full text-center text-xs text-[#5C5549] hover:text-[#171717] cursor-pointer pt-2"
            >
              &larr; Back to password login
            </button>
          )}
        </form>

        <div className="pt-4 border-t border-[#EDE5D8] flex items-center justify-between text-xs text-[#888073]">
          <span>Zero public registration</span>
          <button
            onClick={onBackToStore}
            className="hover:text-[#171717] hover:underline cursor-pointer"
          >
            &larr; Return to storefront
          </button>
        </div>
      </div>
    </div>
  );
};
