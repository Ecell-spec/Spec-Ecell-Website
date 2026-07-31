import { NextResponse } from 'next/server';
import { ApiResponse, PaginatedMeta } from '@/types/api.types';

/**
 * Creates a standardized success HTTP response
 */
export function apiSuccess<T>(
  data: T,
  meta?: PaginatedMeta,
  status: number = 200
): NextResponse<ApiResponse<T>> {
  const body: ApiResponse<T> = {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };

  return NextResponse.json(body, { status });
}

/**
 * Creates a standardized error HTTP response
 */
export function apiError(
  message: string,
  code: string = 'BAD_REQUEST',
  status: number = 400,
  details?: any
): NextResponse<ApiResponse> {
  const body: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  };

  return NextResponse.json(body, { status });
}
