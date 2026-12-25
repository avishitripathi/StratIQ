import { Request, Response } from 'express';
import {
  buildReportSchema,
  compareRequestSchema,
  insightsRequestSchema,
  validateCompetitorSchema,
} from '../middleware/validate.ts';
import {
  calculateComparison,
  calculateMarketInsights,
} from '../services/analyticsService.ts';
import { INDUSTRY_CATALOG, INDUSTRY_LIST } from '../services/industryCatalog.ts';

function parsePrice(raw: number | string): { priceMonthly: number; priceLabel: string } {
  if (typeof raw === 'number') {
    const rounded = Math.max(0, Number(raw.toFixed(2)));
    const formatted = Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
    return { priceMonthly: rounded, priceLabel: `${formatted} / user / mo` };
  }
  const cleaned = raw.trim();
  const match = cleaned.match(/[\d]+(?:\.[\d]{1,2})?/);
  const numeric = match ? Math.max(0, Number(parseFloat(match[0]).toFixed(2))) : 0;
  const formatted = Number.isInteger(numeric) ? `$${numeric}` : `$${numeric.toFixed(2)}`;
  const label = cleaned
    ? cleaned.includes('/')
      ? cleaned.startsWith('$')
        ? cleaned
        : `$${cleaned}`
      : `${formatted} / user / mo`
    : '$0 / user / mo';
  return { priceMonthly: numeric, priceLabel: label };
}

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({ status: 'ok', service: 'stratiq-api' });
}

export function getCurrentUser(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  res.status(200).json({ user: req.user });
}

export function getIndustries(_req: Request, res: Response): void {
  res.status(200).json({ industries: INDUSTRY_LIST });
}

export function computeInsights(req: Request, res: Response): void {
  const parsed = insightsRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid analytics request payload.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const insights = calculateMarketInsights(
    parsed.data.industryId,
    parsed.data.competitors
  );
  res.status(200).json({ insights });
}

export function computeComparison(req: Request, res: Response): void {
  const parsed = compareRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid comparison payload.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const comparison = calculateComparison(
    parsed.data.industryId,
    parsed.data.competitors
  );
  res.status(200).json({ comparison });
}

export function validateCompetitor(req: Request, res: Response): void {
  const parsed = validateCompetitorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the competitor details and try again.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const catalog = INDUSTRY_CATALOG[parsed.data.industryId];
  const { priceMonthly, priceLabel } = parsePrice(parsed.data.startingPrice);
  const freePlanText = parsed.data.freePlan.trim();
  const hasFreePlan = freePlanText.toLowerCase().startsWith('yes');
  const featuresSupported = Math.min(
    catalog.benchmarkFeatures,
    Math.max(0, Math.round(parsed.data.featuresSupported))
  );

  res.status(200).json({
    competitor: {
      industryId: parsed.data.industryId,
      companyName: parsed.data.companyName,
      shortName: parsed.data.companyName.split(/\s+/)[0].slice(0, 40),
      startingPrice: priceMonthly,
      priceLabel,
      hasFreePlan,
      freePlan: freePlanText,
      targetAudience: parsed.data.targetAudience,
      keyFeatures: parsed.data.keyFeatures,
      description: parsed.data.description,
      featuresSupported,
      isIllustrative: false,
    },
  });
}

export function buildReportSnapshot(req: Request, res: Response): void {
  const parsed = buildReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid report generation request.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { industryId, competitors, title } = parsed.data;
  const insights = calculateMarketInsights(industryId, competitors);
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const reportTitle = title ?? `${insights.industryName} Market Snapshot`;
  const summary =
    insights.summary.totalCompetitors > 0
      ? `Computed analysis across ${insights.summary.totalCompetitors} competitor${insights.summary.totalCompetitors === 1 ? '' : 's'} averaging $${insights.summary.averagePrice.toFixed(2)}/user/mo with ${insights.summary.averageFeatureCoveragePct}% benchmark feature coverage.`
      : `Snapshot created for ${insights.industryName} with no competitors recorded yet.`;

  res.status(200).json({
    report: {
      industryId,
      industryName: insights.industryName,
      title: reportTitle,
      dateLabel,
      summary,
      isPrimaryHighlight: true,
      benchmarkFeatures: insights.benchmarkFeatures,
      isIllustrative: insights.hasIllustrativeData,
      competitorsSnapshot: competitors,
      featureGaps: insights.featureGaps,
      recommendations: insights.recommendations.map((rec) => ({
        id: rec.id,
        title: rec.title,
        priority: rec.priority,
        description: rec.description,
        sourceBasis: rec.sourceBasis,
      })),
      analyticsSummary: insights.summary,
    },
  });
}
