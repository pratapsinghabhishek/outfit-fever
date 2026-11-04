import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabase';

export type SiteAnalyticsEvent = 'page_view' | 'product_view' | 'amazon_click';
export type AnalyticsMarketplace = 'IN' | 'US' | 'GB' | 'CA';

const SESSION_KEY = 'outfit_fever_analytics_session_v1';

function getSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = window.crypto.randomUUID();
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Sends anonymous first-party analytics. No name, email, raw IP, referrer,
 * or purchase data is collected. Events are best-effort and never block navigation.
 */
export function trackSiteEvent(
  eventType: SiteAnalyticsEvent,
  path: string,
  productSlug?: string,
  marketplace?: AnalyticsMarketplace,
): void {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY || typeof window === 'undefined') return;
  const sessionId = getSessionId();
  if (!sessionId) return;

  const payload = {
    eventType,
    sessionId,
    path: path.slice(0, 200),
    ...(productSlug ? { productSlug: productSlug.slice(0, 180) } : {}),
    ...(marketplace ? { marketplace } : {}),
  };

  void fetch(SUPABASE_URL + '/functions/v1/track-site-event', {
    method: 'POST',
    keepalive: true,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Analytics is non-critical; never interrupt shopping or navigation.
  });
}
