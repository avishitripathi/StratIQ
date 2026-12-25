import { INDUSTRY_CATALOG, IndustryId } from './industryCatalog.ts';

export interface CompetitorInput {
  id: string;
  companyName: string;
  shortName?: string;
  startingPrice: number;
  priceLabel: string;
  hasFreePlan: boolean;
  freePlan: string;
  targetAudience: string;
  keyFeatures: string;
  description?: string;
  featuresSupported: number;
  isIllustrative?: boolean;
}

export interface ComputedRecommendation {
  id: string;
  title: string;
  priority: 'High Priority' | 'Medium Priority' | 'Low Priority';
  description: string;
  sourceBasis: 'data-backed' | 'illustrative-benchmark';
}

export interface ComputedInsights {
  industryId: IndustryId;
  industryName: string;
  benchmarkFeatures: number;
  hasIllustrativeData: boolean;
  summary: {
    totalCompetitors: number;
    averagePrice: number;
    lowestPrice: number;
    highestPrice: number;
    lowestCompany: string;
    highestCompany: string;
    freePlanCount: number;
    averageFeatureCoveragePct: number;
  };
  overviewHighlights: [
    {
      kicker: string;
      tone: 'primary' | 'success' | 'warning';
      title: string;
      description: string;
      sourceBasis: 'data-backed' | 'illustrative-benchmark';
    },
    {
      kicker: string;
      tone: 'primary' | 'success' | 'warning';
      title: string;
      description: string;
      sourceBasis: 'data-backed' | 'illustrative-benchmark';
    },
    {
      kicker: string;
      tone: 'primary' | 'success' | 'warning';
      title: string;
      description: string;
      sourceBasis: 'data-backed' | 'illustrative-benchmark';
    }
  ];
  featureFrequency: {
    common: string[];
    uncommon: string[];
  };
  featureGaps: {
    commonlyOffered: string[];
    missingFromMost: string[];
    differentiationOpportunities: string[];
  };
  recommendations: ComputedRecommendation[];
  opportunitiesCount: number;
}

export interface ComparisonResult {
  industryId: IndustryId;
  totalSelected: number;
  averageSelectedPrice: number;
  priceSpread: number;
  lowestPriceCompany: string | null;
  highestCoverageCompany: string | null;
  freePlanSharePct: number;
  competitors: CompetitorInput[];
}

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

function extractFeatureTokens(competitors: CompetitorInput[]): {
  common: string[];
  uncommon: string[];
} {
  const counts = new Map<string, { label: string; count: number }>();

  for (const comp of competitors) {
    const rawTokens = comp.keyFeatures
      .split(/[,;/]+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 2);
    const seenForCompany = new Set<string>();

    for (const token of rawTokens) {
      const key = token.toLowerCase();
      if (seenForCompany.has(key)) continue;
      seenForCompany.add(key);
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, {
          label: token.charAt(0).toUpperCase() + token.slice(1),
          count: 1,
        });
      }
    }
  }

  const entries = Array.from(counts.values()).sort((a, b) => b.count - a.count);
  const common = entries
    .filter((entry) => entry.count >= 2)
    .slice(0, 6)
    .map((entry) => `${entry.label} (${entry.count}/${competitors.length})`);
  const uncommon = entries
    .filter((entry) => entry.count === 1)
    .slice(0, 6)
    .map((entry) => entry.label);

  return { common, uncommon };
}

export function calculateMarketInsights(
  industryId: IndustryId,
  competitors: CompetitorInput[]
): ComputedInsights {
  const catalog = INDUSTRY_CATALOG[industryId];
  const benchmarkFeatures = catalog.benchmarkFeatures;
  const total = competitors.length;
  const hasIllustrativeData = competitors.some((c) => Boolean(c.isIllustrative));

  if (total === 0) {
    return {
      industryId,
      industryName: catalog.name,
      benchmarkFeatures,
      hasIllustrativeData: false,
      summary: {
        totalCompetitors: 0,
        averagePrice: 0,
        lowestPrice: 0,
        highestPrice: 0,
        lowestCompany: '',
        highestCompany: '',
        freePlanCount: 0,
        averageFeatureCoveragePct: 0,
      },
      overviewHighlights: [
        {
          kicker: 'Most Features',
          tone: 'primary',
          title: 'No competitors tracked yet',
          description: 'Add competitors on the Competitors page or load the illustrative starter set.',
          sourceBasis: 'data-backed',
        },
        {
          kicker: 'Lowest Pricing',
          tone: 'success',
          title: 'Pricing benchmark pending',
          description: 'Once competitors are added, StratIQ computes entry-tier pricing ranges automatically.',
          sourceBasis: 'data-backed',
        },
        {
          kicker: 'Missing Features',
          tone: 'warning',
          title: 'Opportunities appear here',
          description: 'Feature coverage and differentiation gaps recalculate live from your records.',
          sourceBasis: 'data-backed',
        },
      ],
      featureFrequency: { common: [], uncommon: [] },
      featureGaps: {
        commonlyOffered: [],
        missingFromMost: catalog.illustrativeGaps.missingFromMost,
        differentiationOpportunities: catalog.illustrativeGaps.differentiationOpportunities,
      },
      recommendations: [
        {
          id: `${industryId}-empty-rec`,
          title: 'Add your first competitors to unlock live analytics',
          priority: 'High Priority',
          description:
            'Pricing averages, feature coverage percentages, and gap recommendations are computed directly from your saved competitor records.',
          sourceBasis: 'data-backed',
        },
      ],
      opportunitiesCount: 0,
    };
  }

  const totalPrice = competitors.reduce((sum, c) => sum + c.startingPrice, 0);
  const averagePrice = Number((totalPrice / total).toFixed(2));
  const sortedByPrice = [...competitors].sort((a, b) => a.startingPrice - b.startingPrice);
  const sortedByFeatures = [...competitors].sort(
    (a, b) => b.featuresSupported - a.featuresSupported
  );
  const lowest = sortedByPrice[0];
  const highest = sortedByPrice[sortedByPrice.length - 1];
  const topFeatureComp = sortedByFeatures[0];
  const freePlanCount = competitors.filter((c) => c.hasFreePlan).length;
  const paidOnlyCount = total - freePlanCount;

  const avgFeatureCoveragePct = Math.round(
    (competitors.reduce((sum, c) => sum + c.featuresSupported / benchmarkFeatures, 0) /
      total) *
      100
  );

  const featureFrequency = extractFeatureTokens(competitors);
  const priceSpread = Number((highest.startingPrice - lowest.startingPrice).toFixed(2));
  const sweetSpotLow = Math.max(0, Math.floor(averagePrice));
  const sweetSpotHigh = Math.max(sweetSpotLow + 1, Math.ceil(averagePrice + 1));

  // Merge data-backed feature observations with clearly separated catalog benchmark items
  const commonlyOffered =
    featureFrequency.common.length > 0
      ? featureFrequency.common
      : catalog.illustrativeGaps.commonlyOffered;

  const missingFromMost = catalog.illustrativeGaps.missingFromMost;
  const differentiationOpportunities = catalog.illustrativeGaps.differentiationOpportunities;

  const recommendations: ComputedRecommendation[] = [];

  recommendations.push({
    id: `${industryId}-rec-pricing`,
    title: `Target $${sweetSpotLow}–$${sweetSpotHigh}/user entry pricing`,
    priority: 'High Priority',
    description: `Based on ${total} saved competitor${total === 1 ? '' : 's'}, starting prices span ${formatMoney(lowest.startingPrice)} (${lowest.companyName}) to ${formatMoney(highest.startingPrice)} (${highest.companyName}) with an average of ${formatMoney(averagePrice)}/user/mo.`,
    sourceBasis: 'data-backed',
  });

  if (paidOnlyCount > 0) {
    recommendations.push({
      id: `${industryId}-rec-free-tier`,
      title: 'Lead with a transparent free entry tier',
      priority: 'High Priority',
      description: `${paidOnlyCount} of ${total} tracked competitors omit a permanent free plan. Offering a lightweight free tier reduces adoption friction for smaller buyers.`,
      sourceBasis: 'data-backed',
    });
  } else {
    recommendations.push({
      id: `${industryId}-rec-simplicity`,
      title: 'Differentiate on onboarding speed and clarity',
      priority: 'High Priority',
      description: `All ${total} tracked competitors offer a free plan, and ${topFeatureComp.companyName} covers ${topFeatureComp.featuresSupported}/${benchmarkFeatures} benchmark features. Compete with faster setup rather than feature bloat.`,
      sourceBasis: 'data-backed',
    });
  }

  recommendations.push({
    id: `${industryId}-rec-gaps`,
    title: 'Address unserved workflow capabilities',
    priority: 'Medium Priority',
    description: `Average feature coverage across tracked competitors is ${avgFeatureCoveragePct}% (${benchmarkFeatures} benchmark capabilities). Prioritize items commonly missing across starter tiers.`,
    sourceBasis: 'data-backed',
  });

  recommendations.push({
    id: `${industryId}-rec-spread`,
    title: `Capture switchers across the ${formatMoney(priceSpread)} price spread`,
    priority: 'Low Priority',
    description: `Make migrating from ${lowest.companyName} or ${highest.companyName} effortless with structured CSV import and clear tier limits.`,
    sourceBasis: 'illustrative-benchmark',
  });

  const opportunitiesCount =
    missingFromMost.length > 0
      ? Math.max(1, Math.min(missingFromMost.length, paidOnlyCount > 0 ? missingFromMost.length + 1 : missingFromMost.length))
      : featureFrequency.uncommon.length;

  return {
    industryId,
    industryName: catalog.name,
    benchmarkFeatures,
    hasIllustrativeData,
    summary: {
      totalCompetitors: total,
      averagePrice,
      lowestPrice: Number(lowest.startingPrice.toFixed(2)),
      highestPrice: Number(highest.startingPrice.toFixed(2)),
      lowestCompany: lowest.companyName,
      highestCompany: highest.companyName,
      freePlanCount,
      averageFeatureCoveragePct: avgFeatureCoveragePct,
    },
    overviewHighlights: [
      {
        kicker: 'Most Features',
        tone: 'primary',
        title: `${topFeatureComp.companyName} leads with ${topFeatureComp.featuresSupported} of ${benchmarkFeatures} features`,
        description: `Covers ${Math.round((topFeatureComp.featuresSupported / benchmarkFeatures) * 100)}% of benchmark capabilities. Key features: ${topFeatureComp.keyFeatures}.`,
        sourceBasis: topFeatureComp.isIllustrative ? 'illustrative-benchmark' : 'data-backed',
      },
      {
        kicker: 'Lowest Pricing',
        tone: 'success',
        title: `${lowest.companyName} starts at ${formatMoney(lowest.startingPrice)} / user / mo`,
        description: `${freePlanCount} of ${total} competitors include a free plan. Target audience: ${lowest.targetAudience}.`,
        sourceBasis: lowest.isIllustrative ? 'illustrative-benchmark' : 'data-backed',
      },
      {
        kicker: 'Missing Features',
        tone: 'warning',
        title: `${differentiationOpportunities[0] ?? 'Entry-tier workflow gaps'}`,
        description: `Average benchmark coverage is ${avgFeatureCoveragePct}% across ${total} analysed competitors.`,
        sourceBasis: 'illustrative-benchmark',
      },
    ],
    featureFrequency,
    featureGaps: {
      commonlyOffered,
      missingFromMost,
      differentiationOpportunities,
    },
    recommendations,
    opportunitiesCount,
  };
}

export function calculateComparison(
  industryId: IndustryId,
  competitors: CompetitorInput[]
): ComparisonResult {
  if (competitors.length === 0) {
    return {
      industryId,
      totalSelected: 0,
      averageSelectedPrice: 0,
      priceSpread: 0,
      lowestPriceCompany: null,
      highestCoverageCompany: null,
      freePlanSharePct: 0,
      competitors: [],
    };
  }

  const avg =
    competitors.reduce((sum, c) => sum + c.startingPrice, 0) / competitors.length;
  const byPrice = [...competitors].sort((a, b) => a.startingPrice - b.startingPrice);
  const byFeatures = [...competitors].sort(
    (a, b) => b.featuresSupported - a.featuresSupported
  );
  const freeCount = competitors.filter((c) => c.hasFreePlan).length;

  return {
    industryId,
    totalSelected: competitors.length,
    averageSelectedPrice: Number(avg.toFixed(2)),
    priceSpread: Number(
      (byPrice[byPrice.length - 1].startingPrice - byPrice[0].startingPrice).toFixed(2)
    ),
    lowestPriceCompany: byPrice[0].companyName,
    highestCoverageCompany: byFeatures[0].companyName,
    freePlanSharePct: Math.round((freeCount / competitors.length) * 100),
    competitors,
  };
}
