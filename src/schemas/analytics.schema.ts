import { z } from 'zod';

export const rangeSchema = z
  .object({
    siteId: z.string().min(1),
    fromUtc: z.number().int().nonnegative(),
    toUtc: z.number().int().positive(),
  })
  .refine((v) => v.fromUtc < v.toUtc, { message: 'fromUtc must be before toUtc' });

export const entryExitSchema = z
  .object({
    siteId: z.string().min(1),
    fromUtc: z.number().int().nonnegative(),
    toUtc: z.number().int().positive(),
    pageSize: z.number().int().min(1).max(100).default(20),
    pageNumber: z.number().int().min(1).default(1),
  })
  .refine((v) => v.fromUtc < v.toUtc, { message: 'fromUtc must be before toUtc' });

export const ANALYTICS_METRICS = [
  'footfall',
  'dwell',
  'occupancy',
  'demographics',
  'entry-exit',
] as const;

export type AnalyticsMetric = (typeof ANALYTICS_METRICS)[number];
