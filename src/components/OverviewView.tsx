import { ArrowRight, Plus, Database } from 'lucide-react';
import { formatCurrency } from '../data/markets';
import {
  Competitor,
  ComputedInsights,
  IndustryId,
  IndustryMeta,
} from '../types';
import { PricingBarChart } from './PricingBarChart';

interface OverviewViewProps {
  industries: IndustryMeta[];
  selectedIndustryId: IndustryId;
  onSelectIndustry: (id: IndustryId) => void;
  competitors: Competitor[];
  insights: ComputedInsights | null;
  loadingData: boolean;
  seedingStarter: boolean;
  onLoadStarterData: () => void;
  onGoToCompetitors: () => void;
  onViewFullAnalysis: () => void;
}

const PROGRESS_COLORS = [
  'bg-electric-blue',
  'bg-deep-navy',
  'bg-primary-50',
  'bg-primary-50',
  'bg-primary-80',
];

export function OverviewView({
  industries,
  selectedIndustryId,
  onSelectIndustry,
  competitors,
  insights,
  loadingData,
  seedingStarter,
  onLoadStarterData,
  onGoToCompetitors,
  onViewFullAnalysis,
}: OverviewViewProps) {
  const activeIndustry = industries.find((ind) => ind.id === selectedIndustryId);
  const benchmarkFeatures = activeIndustry?.benchmarkFeatures ?? 12;

  const avgPrice =
    insights?.summary.averagePrice ??
    (competitors.length > 0
      ? competitors.reduce((sum, c) => sum + c.priceMonthly, 0) / competitors.length
      : 0);

  const sortedByFeatures = [...competitors].sort(
    (a, b) => b.featuresSupported - a.featuresSupported
  );

  const highlightToneClass = (tone: 'primary' | 'success' | 'warning') => {
    if (tone === 'primary') return 'text-light-primary';
    if (tone === 'success') return 'text-light-success';
    return 'text-light-warning';
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy">
            Welcome to StratIQ
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant">
            Discover opportunities. Make smarter business decisions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Select industry"
            value={selectedIndustryId}
            onChange={(e) => onSelectIndustry(e.target.value as IndustryId)}
            className="px-4 py-2 rounded-lg bg-pure-white border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
          >
            {industries.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Four Summary Metric Cards */}
      <section
        aria-label="Summary Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant">
            Competitors Analysed
          </span>
          <span className="text-[36px] font-bold tracking-[-0.75px] leading-[44px] text-deep-navy tabular-nums">
            {loadingData ? '—' : competitors.length}
          </span>
          <span className="text-[13px] text-light-primary">
            {insights?.hasIllustrativeData ? 'Includes sample set' : 'Your saved records'}
          </span>
        </article>

        <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant truncate">
            Average Competitor Pricing
          </span>
          <span className="text-[36px] font-bold tracking-[-0.75px] leading-[44px] text-deep-navy tabular-nums">
            {loadingData ? '—' : competitors.length === 0 ? '$0.00' : formatCurrency(avgPrice)}
          </span>
          <span className="text-[13px] text-light-on-surface-variant">
            Per user / month
          </span>
        </article>

        <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant">
            Features Compared
          </span>
          <span className="text-[36px] font-bold tracking-[-0.75px] leading-[44px] text-deep-navy tabular-nums">
            {benchmarkFeatures}
          </span>
          <span className="text-[13px] text-light-on-surface-variant">
            Core workflow capabilities
          </span>
        </article>

        <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant">
            Opportunities Found
          </span>
          <span className="text-[36px] font-bold tracking-[-0.75px] leading-[44px] text-electric-blue tabular-nums">
            {loadingData ? '—' : insights?.opportunitiesCount ?? 0}
          </span>
          <span className="text-[13px] text-light-on-surface-variant">
            Actionable feature gaps
          </span>
        </article>
      </section>

      {/* Empty State when user has no competitors yet in this industry */}
      {!loadingData && competitors.length === 0 ? (
        <section className="bg-pure-white border border-neutral-90 rounded-xl p-8 flex flex-col items-center text-center gap-4">
          <Database className="w-8 h-8 text-electric-blue" aria-hidden="true" />
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="text-[16px] font-semibold text-deep-navy">
              No competitors saved for {activeIndustry?.name ?? 'this industry'} yet
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">
              Add your own competitors to calculate live pricing and feature insights, or
              load the clearly labeled illustrative sample dataset to explore right away.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={seedingStarter}
              onClick={onLoadStarterData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container text-[14px] font-medium hover:bg-light-primary transition-colors disabled:opacity-60"
            >
              <span>{seedingStarter ? 'Loading...' : 'Load Illustrative Sample Set'}</span>
            </button>
            <button
              type="button"
              onClick={onGoToCompetitors}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-90 text-[14px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Competitor</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Main Visualisations (2 Charts) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-4">
              <header>
                <h2 className="text-[16px] font-semibold tracking-[-0.1px] text-deep-navy">
                  Competitor Pricing Comparison
                </h2>
                <p className="text-[13px] text-light-on-surface-variant">
                  Starting paid plan per user / month (USD)
                </p>
              </header>
              {loadingData ? (
                <div className="h-52 bg-light-surface-container-low rounded-lg animate-pulse" />
              ) : (
                <PricingBarChart competitors={competitors} />
              )}
            </article>

            <article className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-4">
              <header>
                <h2 className="text-[16px] font-semibold tracking-[-0.1px] text-deep-navy">
                  Competitor Feature Comparison
                </h2>
                <p className="text-[13px] text-light-on-surface-variant">
                  Core capabilities supported out of {benchmarkFeatures} benchmark features
                </p>
              </header>

              {loadingData ? (
                <div className="flex flex-col gap-4 pt-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-7 bg-light-surface-container-low rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4 pt-1">
                  {sortedByFeatures.map((comp, index) => {
                    const pct = Math.min(
                      100,
                      Math.round((comp.featuresSupported / benchmarkFeatures) * 100)
                    );
                    const barColor =
                      PROGRESS_COLORS[index] ??
                      (index === sortedByFeatures.length - 1
                        ? 'bg-primary-80'
                        : 'bg-primary-50');
                    const countColor =
                      index === 0
                        ? 'text-light-primary'
                        : index === sortedByFeatures.length - 1
                        ? 'text-light-on-surface-variant'
                        : 'text-deep-navy';

                    return (
                      <div key={comp.id} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-medium text-deep-navy truncate">
                            {comp.name}
                          </span>
                          <span
                            className={`font-mono text-[12px] font-medium tabular-nums whitespace-nowrap ${countColor}`}
                          >
                            {comp.featuresSupported} / {benchmarkFeatures}
                          </span>
                        </div>
                        <div className="w-full h-3 bg-primary-95 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          </section>

          {/* Market Insights Section */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-[18px] font-semibold tracking-[-0.2px] text-deep-navy">
                Market Insights
              </h2>
              <button
                type="button"
                onClick={onViewFullAnalysis}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors self-start sm:self-auto text-[14px] font-medium whitespace-nowrap shrink-0"
              >
                <span>View Full Analysis</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {insights && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {insights.overviewHighlights.map((card, idx) => (
                  <article
                    key={card.kicker}
                    className={`rounded-xl p-6 flex flex-col gap-1.5 h-full border ${
                      idx === 0
                        ? 'bg-primary-95 border-primary-90'
                        : 'bg-pure-white border-neutral-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[12px] font-medium ${highlightToneClass(card.tone)}`}
                      >
                        {card.kicker}
                      </span>
                      {card.sourceBasis && (
                        <span className="text-[11px] text-neutral-50 whitespace-nowrap">
                          {card.sourceBasis === 'data-backed' ? 'Data-backed' : 'Illustrative'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[15px] font-semibold text-deep-navy leading-[22px]">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-light-on-surface-variant leading-[18px]">
                      {card.description}
                    </p>
                  </article>
                ))}
              </div>
            )}

            <p className="text-[12px] font-medium text-light-on-surface-variant">
              {insights?.hasIllustrativeData
                ? `Note: Metrics are calculated live from saved records for ${activeIndustry?.name ?? 'this industry'}. Records marked as illustrative are sample benchmarks.`
                : `Note: Metrics are calculated dynamically from your saved ${activeIndustry?.name ?? 'industry'} competitor records.`}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
