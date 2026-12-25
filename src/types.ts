export type NavPage = 'overview' | 'competitors' | 'insights' | 'reports';

export type IndustryId = 'pm' | 'crm' | 'prod';

export type PriorityLevel = 'High Priority' | 'Medium Priority' | 'Low Priority';

export type SourceBasis = 'data-backed' | 'illustrative-benchmark';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  jobTitle?: string;
}

export interface IndustryMeta {
  id: IndustryId;
  name: string;
  description: string;
  benchmarkFeatures: number;
  illustrativeGaps: FeatureGapColumn;
  starterCompetitors: Omit<Competitor, 'id' | 'industryId' | 'userId' | 'isIllustrative'>[];
}

export interface Competitor {
  id: string;
  userId?: string;
  industryId?: IndustryId;
  name: string;
  shortName?: string;
  priceMonthly: number;
  priceLabel: string;
  freePlan: string;
  hasFreePlan: boolean;
  keyFeatures: string;
  targetAudience: string;
  description?: string;
  featuresSupported: number;
  isIllustrative?: boolean;
  isCustom?: boolean;
}

export interface FeatureGapColumn {
  commonlyOffered: string[];
  missingFromMost: string[];
  differentiationOpportunities: string[];
}

export interface BusinessRecommendation {
  id: string;
  title: string;
  priority: PriorityLevel;
  description: string;
  sourceBasis?: SourceBasis;
}

export interface InsightHighlight {
  kicker: string;
  tone: 'primary' | 'success' | 'warning';
  title: string;
  description: string;
  sourceBasis?: SourceBasis;
}

export interface AnalyticsSummary {
  totalCompetitors: number;
  averagePrice: number;
  lowestPrice: number;
  highestPrice: number;
  lowestCompany: string;
  highestCompany: string;
  freePlanCount: number;
  averageFeatureCoveragePct: number;
}

export interface ComputedInsights {
  industryId: IndustryId;
  industryName: string;
  benchmarkFeatures: number;
  hasIllustrativeData: boolean;
  summary: AnalyticsSummary;
  overviewHighlights: [InsightHighlight, InsightHighlight, InsightHighlight];
  featureFrequency: {
    common: string[];
    uncommon: string[];
  };
  featureGaps: FeatureGapColumn;
  recommendations: BusinessRecommendation[];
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
}

export interface IndustryDataset {
  id: IndustryId;
  name: string;
  description?: string;
  benchmarkFeatures: number;
  opportunitiesCount: number;
  defaultSelectedIds: string[];
  competitors: Competitor[];
  overviewHighlights: [InsightHighlight, InsightHighlight, InsightHighlight];
  featureGaps: FeatureGapColumn;
  recommendations: BusinessRecommendation[];
}

export interface MarketReport {
  id: string;
  userId?: string;
  title: string;
  industryId: IndustryId;
  industryName: string;
  date: string;
  summary: string;
  isPrimaryHighlight?: boolean;
  isIllustrative?: boolean;
  competitorsSnapshot: Competitor[];
  benchmarkFeatures: number;
  featureGaps: FeatureGapColumn;
  recommendations: BusinessRecommendation[];
  analyticsSummary?: AnalyticsSummary;
}
