import { auth } from '../lib/firebase';
import {
  ComparisonResult,
  Competitor,
  ComputedInsights,
  IndustryId,
  IndustryMeta,
  MarketReport,
} from '../types';

export interface ApiCompetitorPayload {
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

function toApiCompetitor(c: Competitor): ApiCompetitorPayload {
  return {
    id: c.id,
    companyName: c.name,
    shortName: c.shortName,
    startingPrice: c.priceMonthly,
    priceLabel: c.priceLabel,
    hasFreePlan: c.hasFreePlan,
    freePlan: c.freePlan,
    targetAudience: c.targetAudience,
    keyFeatures: c.keyFeatures,
    description: c.description,
    featuresSupported: c.featuresSupported,
    isIllustrative: Boolean(c.isIllustrative),
  };
}

// Empty in local development (same origin). Set to the backend URL in production.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to call this endpoint.');
  }

  const token = await user.getIdToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // Keep default error message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function fetchIndustriesApi(): Promise<IndustryMeta[]> {
  const res = await apiRequest<{
    industries: {
      id: IndustryId;
      name: string;
      description: string;
      benchmarkFeatures: number;
      illustrativeGaps: IndustryMeta['illustrativeGaps'];
      starterCompetitors: {
        companyName: string;
        shortName: string;
        startingPrice: number;
        priceLabel: string;
        hasFreePlan: boolean;
        freePlan: string;
        keyFeatures: string;
        targetAudience: string;
        description: string;
        featuresSupported: number;
      }[];
    }[];
  }>('/api/industries');

  return res.industries.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    benchmarkFeatures: item.benchmarkFeatures,
    illustrativeGaps: item.illustrativeGaps,
    starterCompetitors: item.starterCompetitors.map((sc) => ({
      name: sc.companyName,
      shortName: sc.shortName,
      priceMonthly: sc.startingPrice,
      priceLabel: sc.priceLabel,
      hasFreePlan: sc.hasFreePlan,
      freePlan: sc.freePlan,
      keyFeatures: sc.keyFeatures,
      targetAudience: sc.targetAudience,
      description: sc.description,
      featuresSupported: sc.featuresSupported,
    })),
  }));
}

export async function computeInsightsApi(
  industryId: IndustryId,
  competitors: Competitor[]
): Promise<ComputedInsights> {
  const res = await apiRequest<{ insights: ComputedInsights }>('/api/analytics/insights', {
    method: 'POST',
    body: JSON.stringify({
      industryId,
      competitors: competitors.map(toApiCompetitor),
    }),
  });
  return res.insights;
}

export async function computeComparisonApi(
  industryId: IndustryId,
  competitors: Competitor[]
): Promise<ComparisonResult> {
  const res = await apiRequest<{ comparison: ComparisonResult }>('/api/analytics/compare', {
    method: 'POST',
    body: JSON.stringify({
      industryId,
      competitors: competitors.map(toApiCompetitor),
    }),
  });
  return res.comparison;
}

export async function validateCompetitorApi(input: {
  industryId: IndustryId;
  companyName: string;
  startingPrice: string | number;
  freePlan: string;
  targetAudience: string;
  keyFeatures: string;
  description?: string;
  featuresSupported: number;
}): Promise<{
  industryId: IndustryId;
  companyName: string;
  shortName: string;
  startingPrice: number;
  priceLabel: string;
  hasFreePlan: boolean;
  freePlan: string;
  targetAudience: string;
  keyFeatures: string;
  description: string;
  featuresSupported: number;
  isIllustrative: boolean;
}> {
  const res = await apiRequest<{
    competitor: {
      industryId: IndustryId;
      companyName: string;
      shortName: string;
      startingPrice: number;
      priceLabel: string;
      hasFreePlan: boolean;
      freePlan: string;
      targetAudience: string;
      keyFeatures: string;
      description: string;
      featuresSupported: number;
      isIllustrative: boolean;
    };
  }>('/api/competitors/validate', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.competitor;
}

export async function buildReportSnapshotApi(
  industryId: IndustryId,
  competitors: Competitor[],
  title?: string
): Promise<
  Omit<MarketReport, 'id' | 'date' | 'competitorsSnapshot'> & {
    dateLabel: string;
    competitorsSnapshot: ApiCompetitorPayload[];
  }
> {
  const res = await apiRequest<{
    report: Omit<MarketReport, 'id' | 'date' | 'competitorsSnapshot'> & {
      dateLabel: string;
      competitorsSnapshot: ApiCompetitorPayload[];
    };
  }>('/api/reports/build', {
    method: 'POST',
    body: JSON.stringify({
      industryId,
      title,
      competitors: competitors.map(toApiCompetitor),
    }),
  });
  return res.report;
}
