import { formatCurrency } from '../data/markets';
import {
  Competitor,
  ComputedInsights,
  IndustryId,
  IndustryMeta,
  PriorityLevel,
} from '../types';
import { PricingBarChart } from './PricingBarChart';

interface MarketInsightsViewProps {
  industries: IndustryMeta[];
  selectedIndustryId: IndustryId;
  onSelectIndustry: (id: IndustryId) => void;
  competitors: Competitor[];
  insights: ComputedInsights | null;
  loadingData: boolean;
}

function priorityStyle(priority: PriorityLevel): string {
  if (priority === 'High Priority') {
    return 'bg-error-95 text-light-error';
  }
  if (priority === 'Medium Priority') {
    return 'bg-warning-95 text-light-warning';
  }
  return 'bg-success-95 text-light-success';
}

export function MarketInsightsView({
  industries,
  selectedIndustryId,
  onSelectIndustry,
  competitors,
  insights,
  loadingData,
}: MarketInsightsViewProps) {
  const activeIndustry = industries.find((ind) => ind.id === selectedIndustryId);
  const summary = insights?.summary;
  const featureGaps = insights?.featureGaps ?? activeIndustry?.illustrativeGaps;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy">
            Market Insights
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant">
            Understand market pricing, spot missing features, and act on clear business recommendations.
          </p>
        </div>

        <select
          aria-label="Select industry"
          value={selectedIndustryId}
          onChange={(e) => onSelectIndustry(e.target.value as IndustryId)}
          className="px-4 py-2 rounded-lg bg-pure-white border border-neutral-90 text-[13px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none shrink-0 self-start sm:self-auto"
        >
          {industries.map((ind) => (
            <option key={ind.id} value={ind.id}>
              {ind.name}
            </option>
          ))}
        </select>
      </header>

      {/* Section 1: Pricing Insights */}
      <section className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-semibold tracking-[-0.2px] text-deep-navy">
            1. Pricing Insights
          </h2>
          {summary && summary.totalCompetitors > 0 && (
            <span className="text-[12px] text-light-on-surface-variant tabular-nums">
              {summary.freePlanCount} of {summary.totalCompetitors} offer free plans ·{' '}
              {summary.averageFeatureCoveragePct}% avg feature coverage
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-primary-95 rounded-lg p-4 flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-primary">
              Average Market Pricing
            </span>
            <span className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy tabular-nums">
              {loadingData || !summary || summary.totalCompetitors === 0
                ? '—'
                : `${formatCurrency(summary.averagePrice)} / mo`}
            </span>
          </div>

          <div className="bg-light-surface-container-low rounded-lg p-4 flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Lowest Competitor Price
            </span>
            <span className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-light-success tabular-nums">
              {loadingData || !summary || !summary.lowestCompany
                ? '—'
                : `${formatCurrency(summary.lowestPrice)} (${summary.lowestCompany.split(' ')[0]})`}
            </span>
          </div>

          <div className="bg-light-surface-container-low rounded-lg p-4 flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Highest Competitor Price
            </span>
            <span className="text-[24px] font-semibold tracking-[-0.4px] leading-8 text-deep-navy tabular-nums">
              {loadingData || !summary || !summary.highestCompany
                ? '—'
                : `${formatCurrency(summary.highestPrice)} (${summary.highestCompany.split(' ')[0]})`}
            </span>
          </div>
        </div>

        {competitors.length > 0 && (
          <div className="pt-2">
            <PricingBarChart competitors={competitors} compact />
          </div>
        )}
      </section>

      {/* Section 2: Feature Gaps */}
      <section className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-semibold tracking-[-0.2px] text-deep-navy">
            2. Feature Gaps
          </h2>
          <span className="text-[12px] text-neutral-50">
            Common features parsed from your saved records; gap benchmarks are illustrative.
          </span>
        </div>

        {featureGaps && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="bg-light-surface-container-low rounded-lg p-4 flex flex-col gap-2">
              <h3 className="text-[14px] font-semibold text-deep-navy">
                Commonly Offered
              </h3>
              {featureGaps.commonlyOffered.length > 0 ? (
                <ul className="text-[13px] text-light-on-surface-variant list-disc pl-4 flex flex-col gap-1.5 leading-[18px]">
                  {featureGaps.commonlyOffered.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-light-on-surface-variant">
                  Add competitors to detect overlapping features automatically.
                </p>
              )}
            </div>

            <div className="bg-light-surface-container-low rounded-lg p-4 flex flex-col gap-2">
              <h3 className="text-[14px] font-semibold text-deep-navy">
                Missing From Most
              </h3>
              <ul className="text-[13px] text-light-on-surface-variant list-disc pl-4 flex flex-col gap-1.5 leading-[18px]">
                {featureGaps.missingFromMost.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-primary-95 border border-primary-90 rounded-lg p-4 flex flex-col gap-2">
              <h3 className="text-[14px] font-semibold text-light-primary">
                Differentiation Opportunities
              </h3>
              <ul className="text-[13px] text-deep-navy list-disc pl-4 flex flex-col gap-1.5 leading-[18px]">
                {featureGaps.differentiationOpportunities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {insights && insights.featureFrequency.uncommon.length > 0 && (
          <div className="pt-2 border-t border-neutral-90 flex flex-col gap-1">
            <span className="text-[12px] font-medium text-deep-navy">
              Uncommon / Differentiating Features Detected (1 competitor each)
            </span>
            <p className="text-[13px] text-light-on-surface-variant">
              {insights.featureFrequency.uncommon.join(' · ')}
            </p>
          </div>
        )}
      </section>

      {/* Section 3: Business Recommendations */}
      <section className="flex flex-col gap-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.2px] text-deep-navy">
          3. Business Recommendations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {(insights?.recommendations ?? []).map((rec) => (
            <article
              key={rec.id}
              className="bg-pure-white border border-neutral-90 rounded-xl p-6 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-deep-navy leading-[22px]">
                  {rec.title}
                </h3>
                <span
                  className={`text-[12px] font-medium px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${priorityStyle(
                    rec.priority
                  )}`}
                >
                  {rec.priority}
                </span>
              </div>
              <p className="text-[13px] text-light-on-surface-variant leading-[18px]">
                {rec.description}
              </p>
              {rec.sourceBasis && (
                <span className="text-[11px] text-neutral-50 mt-auto pt-1">
                  Basis:{' '}
                  {rec.sourceBasis === 'data-backed'
                    ? 'Calculated from your competitor records'
                    : 'Illustrative market benchmark'}
                </span>
              )}
            </article>
          ))}
        </div>

        <p className="text-[12px] font-medium text-light-on-surface-variant">
          {insights?.hasIllustrativeData
            ? `Note: ${activeIndustry?.name ?? 'Industry'} view includes illustrative sample competitors alongside any custom records you add.`
            : `Note: Findings are calculated dynamically from your saved ${activeIndustry?.name ?? 'industry'} competitor records.`}
        </p>
      </section>
    </div>
  );
}
