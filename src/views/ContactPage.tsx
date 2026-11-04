import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { submitContactMessage } from '../utils/storage';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; action: string; theme?: 'light' | 'dark' | 'auto'; callback: (token: string) => void; 'expired-callback'?: () => void; 'error-callback'?: () => void; }) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface ContactPageProps {
  onBack: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onBack }) => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const turnstileSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Editorial Inquiry',
    message: '',
    // Honeypot field (hidden from legitimate users)
    hp_company: '',
  });

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;
    let script: HTMLScriptElement | null = null;
    const renderWidget = () => {
      if (cancelled || !turnstileContainer.current || !window.turnstile || turnstileWidgetId.current) return;
      try {
        turnstileWidgetId.current = window.turnstile.render(turnstileContainer.current, {
          sitekey: turnstileSiteKey, action: 'contact_submit', theme: 'light',
          callback: (token) => { setCaptchaToken(token); setCaptchaError(null); },
          'expired-callback': () => setCaptchaToken(''),
          'error-callback': () => { setCaptchaToken(''); setCaptchaError('Anti-spam check could not load. Refresh and try again.'); },
        });
      } catch { setCaptchaError('Anti-spam check could not load. Refresh and try again.'); }
    };
    const onLoad = () => renderWidget();
    const onError = () => setCaptchaError('Anti-spam check could not load. Refresh and try again.');
    if (window.turnstile) renderWidget();
    else {
      script = document.querySelector<HTMLScriptElement>('#cloudflare-turnstile-script');
      const shouldAppend = !script;
      if (!script) {
        script = document.createElement('script'); script.id = 'cloudflare-turnstile-script';
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true; script.defer = true;
      }
      script.addEventListener('load', onLoad); script.addEventListener('error', onError);
      if (shouldAppend) document.head.appendChild(script);
    }
    return () => {
      cancelled = true; script?.removeEventListener('load', onLoad); script?.removeEventListener('error', onError);
      if (turnstileWidgetId.current && window.turnstile) window.turnstile.remove(turnstileWidgetId.current);
      turnstileWidgetId.current = null;
    };
  }, [turnstileSiteKey]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!turnstileSiteKey || !captchaToken) { setErrorMessage('Please complete the anti-spam verification before submitting.'); return; }

    // Bot detection via honeypot
    if (formData.hp_company.trim().length > 0) {
      // Silently discard spam bot submission
      setSubmitted(true);
      return;
    }

    // Input validations
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (name.length < 2) {
      setErrorMessage('Please enter your full name (minimum 2 characters).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (message.length < 10) {
      setErrorMessage('Please enter a descriptive message (minimum 10 characters).');
      return;
    }

    if (message.length > 3000) {
      setErrorMessage('Message exceeds the 3,000 character maximum limit.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await submitContactMessage({
        name,
        email,
        subject: formData.subject,
        message,
        turnstileToken: captchaToken,
        hp_company: formData.hp_company,
      });

      if (result.success) {
        setSubmitted(true);
        setCaptchaToken('');
        if (turnstileWidgetId.current && window.turnstile) window.turnstile.reset(turnstileWidgetId.current);
      } else {
        setCaptchaToken('');
        if (turnstileWidgetId.current && window.turnstile) window.turnstile.reset(turnstileWidgetId.current);
        setErrorMessage(result.error || 'We could not send your message right now. Please try again shortly.');
      }
    } catch (err: any) {
      setCaptchaToken('');
      if (turnstileWidgetId.current && window.turnstile) window.turnstile.reset(turnstileWidgetId.current);
      setErrorMessage('We could not send your message right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-in fade-in duration-200">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Lookbook</span>
      </button>

      <div className="border-b border-[#E5DDD0] pb-6 space-y-2">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
          Get in Touch
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
          Editorial & Affiliate Inquiries
        </h1>
        <p className="text-sm text-[#5C5549] font-sans">
          Have an outfit recommendation, stylist partnership proposal, or feedback on regional Amazon links?
        </p>
      </div>

      {submitted ? (
        <div className="p-8 bg-white border border-emerald-300 rounded-sm text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#171717]">Message Received</h3>
          <p className="text-xs text-[#5C5549] max-w-md mx-auto leading-relaxed">
            Your inquiry has been received by our editorial desk. We will review it and respond using the email address you provided.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setFormData({ name: '', email: '', subject: 'Editorial Inquiry', message: '', hp_company: '' });
            }}
            className="text-xs uppercase tracking-widest font-bold text-[#F36A2E] hover:underline cursor-pointer"
          >
            Send Another Note &rarr;
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-8 bg-white border border-[#E5DDD0] rounded-sm space-y-6 shadow-sm">
          {/* Real Error Feedback Banner */}
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 rounded flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Submission Error:</span> {errorMessage}
              </div>
            </div>
          )}

          {/* Honeypot field (hidden for spam bot protection) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="hp_company">Company</label>
            <input
              type="text"
              id="hp_company"
              tabIndex={-1}
              autoComplete="off"
              value={formData.hp_company}
              onChange={(e) => setFormData({ ...formData, hp_company: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                Your Name *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Elena Vance"
                className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                Email Address *
              </label>
              <input
                type="email"
                required
                maxLength={150}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. elena@example.com"
                className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
              Inquiry Type
            </label>
            <select
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
            >
              <option value="Editorial Inquiry">Editorial & Styling Suggestion</option>
              <option value="Affiliate Partnership">Amazon Affiliate / Program Inquiry</option>
              <option value="Regional Link Report">Report a Broken Amazon Regional Link</option>
              <option value="Brand Collaboration">Brand Lookbook Collaboration</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                Message Content *
              </label>
              <span className="text-[10px] text-[#888073]">Max 3,000 characters</span>
            </div>
            <textarea
              required
              rows={5}
              maxLength={3000}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Tell us what's on your mind or provide details about the piece / outfit in question..."
              className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
            />
          </div>

          {!turnstileSiteKey && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 text-xs text-amber-900 rounded" role="status">
              Contact submissions are temporarily paused while anti-spam protection is being configured.
            </div>
          )}
          {captchaError && <p className="text-xs text-red-700" role="alert">{captchaError}</p>}
          {turnstileSiteKey && <div className="space-y-2">
            <div ref={turnstileContainer} aria-label="Anti-spam verification" />
            {!captchaToken && <p className="text-[10px] text-[#888073]">Complete the anti-spam check to send your message.</p>}
          </div>}
          <button
            type="submit"
            disabled={submitting || !turnstileSiteKey || !captchaToken}
            className="w-full py-3.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-[0.2em] font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Transmitting Inquiry...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Editorial Dispatch</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
