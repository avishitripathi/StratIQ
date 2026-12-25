import { z } from 'zod';

export const industryIdSchema = z.enum(['pm', 'crm', 'prod']);

export const competitorPayloadSchema = z.object({
  id: z.string().min(1).max(128),
  companyName: z.string().trim().min(1).max(120),
  shortName: z.string().trim().min(1).max(40).optional(),
  startingPrice: z.number().finite().min(0).max(100000),
  priceLabel: z.string().trim().min(1).max(60),
  hasFreePlan: z.boolean(),
  freePlan: z.string().trim().min(1).max(120),
  targetAudience: z.string().trim().min(1).max(200),
  keyFeatures: z.string().trim().min(1).max(600),
  description: z.string().trim().max(1000).optional(),
  featuresSupported: z.number().finite().min(0).max(50),
  isIllustrative: z.boolean().optional(),
});

export const validateCompetitorSchema = z.object({
  industryId: industryIdSchema,
  companyName: z.string().trim().min(1, 'Company name is required').max(120),
  startingPrice: z.union([z.number().finite().min(0).max(100000), z.string().trim().max(60)]),
  freePlan: z.string().trim().min(1).max(120).default('No free plan'),
  targetAudience: z.string().trim().min(1).max(200).default('Small teams'),
  keyFeatures: z.string().trim().min(1).max(600).default('Core workflow tools'),
  description: z.string().trim().max(1000).optional().default(''),
  featuresSupported: z.number().finite().min(0).max(50),
});

export const insightsRequestSchema = z.object({
  industryId: industryIdSchema,
  competitors: z.array(competitorPayloadSchema).max(50),
});

export const compareRequestSchema = z.object({
  industryId: industryIdSchema,
  competitors: z.array(competitorPayloadSchema).max(20),
});

export const buildReportSchema = z.object({
  industryId: industryIdSchema,
  title: z.string().trim().min(1).max(160).optional(),
  competitors: z.array(competitorPayloadSchema).max(50),
});
