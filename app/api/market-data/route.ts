import { NextRequest, NextResponse } from 'next/server';
import { getMarketData } from '@/lib/queries';
import { ComparisonResponse } from '@/types/market-data';
import { formatDate, getMonthAgo, getYearAgo, getStartOfMonth, getEndOfMonth } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Get zip codes from query parameter
    const zipCodesParam = searchParams.get('zipCodes');
    if (!zipCodesParam) {
      return NextResponse.json(
        { error: 'Missing required parameter: zipCodes' },
        { status: 400 }
      );
    }

    const zipCodes = zipCodesParam.split(',').map(zip => zip.trim());

    if (zipCodes.length === 0) {
      return NextResponse.json(
        { error: 'At least one zip code is required' },
        { status: 400 }
      );
    }

    // Get compare mode
    const compareMode = searchParams.get('compareMode') || 'custom';

    let startDate: string;
    let endDate: string;

    // Calculate date ranges based on compare mode
    const now = new Date();
    const currentMonthStart = getStartOfMonth(now);
    const currentMonthEnd = getEndOfMonth(now);

    switch (compareMode) {
      case 'month-over-month': {
        const priorMonthStart = getStartOfMonth(getMonthAgo(now));
        const priorMonthEnd = getEndOfMonth(getMonthAgo(now));
        startDate = formatDate(priorMonthStart);
        endDate = formatDate(currentMonthEnd);
        break;
      }
      case 'year-over-year': {
        const yearAgoStart = getStartOfMonth(getYearAgo(now));
        const yearAgoEnd = getEndOfMonth(getYearAgo(now));
        startDate = formatDate(yearAgoStart);
        endDate = formatDate(currentMonthEnd);
        break;
      }
      case 'custom':
      default: {
        const startParam = searchParams.get('startDate');
        const endParam = searchParams.get('endDate');

        if (!startParam || !endParam) {
          return NextResponse.json(
            { error: 'Start date and end date are required for custom date range' },
            { status: 400 }
          );
        }

        startDate = startParam;
        endDate = endParam;
        break;
      }
    }

    // Validate dates
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      );
    }

    if (startDateObj > endDateObj) {
      return NextResponse.json(
        { error: 'Start date must be before end date' },
        { status: 400 }
      );
    }

    // Fetch data from DataBricks
    const data = await getMarketData(zipCodes, startDate, endDate);

    const response: ComparisonResponse = {
      data,
      metadata: {
        dateRange: {
          start: startDate,
          end: endDate,
        },
        compareMode,
        timestamp: new Date().toISOString(),
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('API Error:', error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
        data: [],
        metadata: {
          dateRange: { start: '', end: '' },
          compareMode: 'custom',
          timestamp: new Date().toISOString(),
        },
      },
      { status: 500 }
    );
  }
}
