import { NextResponse, type NextRequest } from 'next/server';
import { errorResponse, getSessionToken, handleRouteError } from '@/lib/api/route-helpers';
import { upstream } from '@/lib/api/upstream';
import { ANALYTICS_METRICS, entryExitSchema, rangeSchema } from '@/schemas/analytics.schema';
import type { AnalyticsMetric } from '@/schemas/analytics.schema';

function isMetric(value: string): value is AnalyticsMetric {
  return (ANALYTICS_METRICS as readonly string[]).includes(value);
}

export async function POST(request: NextRequest, ctx: RouteContext<'/api/analytics/[metric]'>) {
  const { metric } = await ctx.params;
  if (!isMetric(metric)) return errorResponse('Unknown metric', 404);

  const token = await getSessionToken();
  if (!token) return errorResponse('Not signed in', 401);

  try {
    const raw = await request.json().catch(() => ({}));
    const body = metric === 'entry-exit' ? entryExitSchema.parse(raw) : rangeSchema.parse(raw);
    const data = await upstream(`/api/analytics/${metric}`, { method: 'POST', token, body });
    return NextResponse.json(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
