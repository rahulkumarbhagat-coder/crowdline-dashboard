import { NextResponse } from 'next/server';
import { errorResponse, getSessionToken, handleRouteError } from '@/lib/api/route-helpers';
import { upstream } from '@/lib/api/upstream';
import type { Site } from '@/types/api.types';

export async function GET() {
  const token = await getSessionToken();
  if (!token) return errorResponse('Not signed in', 401);
  try {
    const sites = await upstream<Site[]>('/api/sites', { token });
    return NextResponse.json(sites);
  } catch (err) {
    return handleRouteError(err);
  }
}
