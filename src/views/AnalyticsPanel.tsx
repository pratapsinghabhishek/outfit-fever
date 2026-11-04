import React, { useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, CalendarDays, Eye, MousePointerClick, RefreshCw, Users } from 'lucide-react';
import { fetchSiteAnalyticsSummary, SiteAnalyticsSummary } from '../utils/storage';

type Period = 'today' | '7d' | '30d' | 'month' | 'lifetime' | 'custom';

function localDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function getRange(period: Period, customFrom: string, customTo: string): { from: string; to: string } {
  const now = new Date();
  const end = new Date(now);
  let start = new Date(now);

  if (period === 'today') {
    start.setHours(0, 0, 0, 0);
  } else if (period === '7d') {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (period === '30d') {
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  } else if (period === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (period === 'lifetime') {
    start = new Date('2026-11-04T00:00:00.000Z');
  } else {
    start = new Date(customFrom + 'T00:00:00');
    const inclusiveEnd = new Date(customTo + 'T00:00:00');
    inclusiveEnd.setDate(inclusiveEnd.getDate() + 1);
    end.setTime(inclusiveEnd.getTime());
  }

  return { from: start.toISOString(), to: end.toISOString() };
}

function number(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value || 0);
}

function percent(numerator: number, denominator: number): string {
  if (!denominator) return '0%';
  return Math.round((numerator / denominator) * 1000) / 10 + '%';
}

export const AnalyticsPanel: React.FC = () => {
  const now = new Date();
  const defaultFrom = new Date(now);
  defaultFrom.setDate(defaultFrom.getDate() - 29);
  const [period, setPeriod] = useState<Period>('30d');
  const [customFrom, setCustomFrom] = useState(localDateValue(defaultFrom));
  const [customTo, setCustomTo] = useState(localDateValue(now));
  const [summary, setSummary] = useState<SiteAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const range = useMemo(
    () => getRange(period, customFrom, customTo),
    [period, customFrom, customTo],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      const result = await fetchSiteAnalyticsSummary(range.from, range.to);
      if (cancelled) return;
      if (result.error) {
        setSummary(null);
        setError(result.error);
      } else {
        setSummary(result.data);
      }
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [range.from, range.to, refreshCount]);

  const totals = summary?.totals || { visitors: 0, page_views: 0, product_views: 0, amazon_clicks: 0 };
  const ctr = percent(totals.amazon_clicks, totals.product_views);
  const useMonthly = period === 'lifetime' || (new Date(range.to).getTime() - new Date(range.from).getTime()) > 45 * 24 * 60 * 60 * 1000;
  const trendRows = useMonthly ? (summary?.monthly || []).map((row) => ({
    label: new Date(row.month).toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
    views: row.product_views,
    clicks: row.amazon_clicks,
  })) : (summary?.daily || []).map((row) => ({
    label: new Date(row.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    views: row.product_views,
    clicks: row.amazon_clicks,
  }));

  const maxTrend = Math.max(1, ...trendRows.map((row) => Math.max(row.views, row.clicks)));
  const topProducts = summary?.top_products || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#F36A2E] text-[10px] uppercase tracking-[0.25em] font-bold">
            <Activity className="w-4 h-4" /> Storefront performance
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#171717]">Views & Amazon Clicks</h2>
          <p className="text-xs text-[#6B6356]">Anonymous website activity. Amazon orders and commissions are reported separately by Amazon.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="analytics-period">Analytics date range</label>
          <select
            id="analytics-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
            className="px-3 py-2 bg-white border border-[#DDD3C2] text-xs text-[#171717]"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="month">This month</option>
            <option value="lifetime">Lifetime</option>
            <option value="custom">Custom dates</option>
          </select>
          <button
            onClick={() => setRefreshCount((count) => count + 1)}
            className="px-3 py-2 border border-[#DDD3C2] bg-white text-xs text-[#5C5549] hover:text-[#F36A2E] flex items-center gap-1.5"
            title="Refresh analytics"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
            Refresh
          </button>
        </div>
      </div>

      {period === 'custom' && (
        <div className="flex flex-wrap items-end gap-3 p-4 bg-white border border-[#DDD3C2]">
          <label className="text-[10px] uppercase tracking-wider font-bold text-[#6B6356] space-y-1">
            From
            <input type="date" value={customFrom} max={customTo} onChange={(e) => setCustomFrom(e.target.value)} className="block px-3 py-2 border border-[#DDD3C2] text-xs text-[#171717]" />
          </label>
          <label className="text-[10px] uppercase tracking-wider font-bold text-[#6B6356] space-y-1">
            To
            <input type="date" value={customTo} min={customFrom} max={localDateValue(new Date())} onChange={(e) => setCustomTo(e.target.value)} className="block px-3 py-2 border border-[#DDD3C2] text-xs text-[#171717]" />
          </label>
          <span className="text-[10px] text-[#807769]">Choose a date range up to 400 days.</span>
        </div>
      )}

      {error && (
        <div className="p-4 border border-red-200 bg-red-50 text-sm text-red-800" role="alert">
          Could not load analytics: {error}
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="p-5 bg-white border border-[#DDD3C2] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#6B6356]">
            Visitor sessions <Users className="w-4 h-4 text-[#F36A2E]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#171717] tabular-nums">{loading ? '—' : number(totals.visitors)}</div>
          <p className="text-[10px] text-[#807769]">Approx. sessions, not verified people</p>
        </div>
        <div className="p-5 bg-white border border-[#DDD3C2] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#6B6356]">
            Page views <Eye className="w-4 h-4 text-[#F36A2E]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#171717] tabular-nums">{loading ? '—' : number(totals.page_views)}</div>
          <p className="text-[10px] text-[#807769]">Public pages opened</p>
        </div>
        <div className="p-5 bg-white border border-[#DDD3C2] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#6B6356]">
            Product views <Eye className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="font-serif text-3xl font-bold text-emerald-700 tabular-nums">{loading ? '—' : number(totals.product_views)}</div>
          <p className="text-[10px] text-[#807769]">Individual lookbook pages</p>
        </div>
        <div className="p-5 bg-white border border-[#DDD3C2] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#6B6356]">
            Amazon clicks <MousePointerClick className="w-4 h-4 text-[#F36A2E]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#F36A2E] tabular-nums">{loading ? '—' : number(totals.amazon_clicks)}</div>
          <p className="text-[10px] text-[#807769]">Click-through rate: {ctr}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <section className="xl:col-span-3 bg-white border border-[#DDD3C2] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#171717]">Performance trend</h3>
              <p className="text-[10px] text-[#807769]">{useMonthly ? 'Monthly totals' : 'Daily totals'} · product views and Amazon clicks</p>
            </div>
            <BarChart3 className="w-5 h-5 text-[#F36A2E]" />
          </div>
          {trendRows.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#807769]">No tracked activity for this date range yet.</div>
          ) : (
            <div className="space-y-3">
              {trendRows.slice(-14).map((row) => (
                <div key={row.label} className="grid grid-cols-[58px_1fr_74px] sm:grid-cols-[72px_1fr_90px] items-center gap-3">
                  <span className="text-[10px] text-[#6B6356]">{row.label}</span>
                  <div className="space-y-1.5">
                    <div className="h-2 bg-[#F1EDE5] rounded-full overflow-hidden">
                      <div className="h-full bg-[#171717] rounded-full" style={{ width: (row.views / maxTrend * 100) + '%' }} />
                    </div>
                    <div className="h-2 bg-[#F1EDE5] rounded-full overflow-hidden">
                      <div className="h-full bg-[#F36A2E] rounded-full" style={{ width: (row.clicks / maxTrend * 100) + '%' }} />
                    </div>
                  </div>
                  <span className="text-[10px] text-right tabular-nums text-[#6B6356]">{number(row.views)} / {number(row.clicks)}</span>
                </div>
              ))}
              <div className="flex flex-wrap gap-4 pt-2 text-[10px] text-[#6B6356]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-[#171717] rounded-full" /> Product views</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-[#F36A2E] rounded-full" /> Amazon clicks</span>
              </div>
            </div>
          )}
        </section>

        <section className="xl:col-span-2 bg-white border border-[#DDD3C2] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#171717]">Top products</h3>
              <p className="text-[10px] text-[#807769]">Ranked by Amazon outbound clicks</p>
            </div>
            <CalendarDays className="w-5 h-5 text-[#F36A2E]" />
          </div>
          {topProducts.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#807769]">Product performance will appear after visitors browse and click.</div>
          ) : (
            <div className="space-y-3">
              {topProducts.slice(0, 10).map((product) => (
                <div key={product.slug} className="border-b border-[#EFE9DF] pb-3 last:border-0">
                  <div className="text-xs font-semibold text-[#171717] truncate">{product.title}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6B6356]">
                    <span>{number(product.views)} views</span>
                    <span className="font-bold text-[#F36A2E]">{number(product.clicks)} clicks</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="p-4 bg-[#EFE9DF] border border-[#DDD3C2] text-[11px] leading-relaxed text-[#5C5549] space-y-1">
        <p className="font-bold text-[#171717]">How to read these numbers</p>
        <p>Visitor sessions are approximate browser sessions, not verified unique people. Some visitors may block analytics. Website clicks count the outbound button press; Amazon independently reports clicks, orders, dispatched items and commissions in Associates Central.</p>
        <p>Tracking starts when this analytics release is deployed. Earlier visits and clicks cannot be reconstructed, so no historical numbers are invented.</p>
      </div>
    </div>
  );
};
