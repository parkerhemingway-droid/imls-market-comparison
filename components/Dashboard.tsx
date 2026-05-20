'use client';

import React, { useState, useEffect } from 'react';
import { ZipCodeSelector } from './ZipCodeSelector';
import { DateRangePicker } from './DateRangePicker';
import { MetricCard } from './MetricCard';
import { ComparisonTable } from './ComparisonTable';
import { MetricChart } from './MetricChart';
import { MarketMetrics, ComparisonResponse } from '@/types/market-data';
import { formatCurrency, formatNumber, formatPercentage, formatDate } from '@/lib/utils';
import { Download, Loader2 } from 'lucide-react';

export function Dashboard() {
  const [zipCodes, setZipCodes] = useState<string[]>(['83702', '83704', '83716']);
  const [startDate, setStartDate] = useState<string>(
    formatDate(new Date(new Date().setMonth(new Date().getMonth() - 1)))
  );
  const [endDate, setEndDate] = useState<string>(formatDate(new Date()));
  const [data, setData] = useState<MarketMetrics[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (zipCodes.length === 0) {
      setError('Please select at least one zip code');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        zipCodes: zipCodes.join(','),
        startDate,
        endDate,
        compareMode: 'custom',
      });

      const response = await fetch(`/api/market-data?${params}`);
      const result: ComparisonResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch data');
      }

      setData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (zipCodes.length > 0) {
      fetchData();
    }
  }, [zipCodes, startDate, endDate]);

  const handleExportCSV = () => {
    if (data.length === 0) return;

    const headers = [
      'Zip Code',
      'Median Sale Price',
      'Avg Price per Sqft',
      'Median Days on Market',
      'Closed Volume',
      'Pending Volume',
      'New Listing Volume',
      'Sold/List Ratio',
      'Cancelled Listings',
    ];

    const rows = data.map((row) => [
      row.zipCode,
      row.medianSalePrice || '',
      row.avgPricePerSqft || '',
      row.medianDaysOnMarket || '',
      row.closedVolume,
      row.pendingVolume,
      row.newListingVolume,
      row.soldListRatio || '',
      row.cancelledListings,
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market-comparison-${formatDate(new Date())}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Calculate aggregate metrics
  const totalClosed = data.reduce((sum, row) => sum + row.closedVolume, 0);
  const avgMedianPrice =
    data.reduce((sum, row) => sum + (row.medianSalePrice || 0), 0) / (data.length || 1);
  const avgDaysOnMarket =
    data.reduce((sum, row) => sum + (row.medianDaysOnMarket || 0), 0) / (data.length || 1);
  const totalPending = data.reduce((sum, row) => sum + row.pendingVolume, 0);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold">IMLS Market Comparison</h1>
          <p className="mt-2 text-muted-foreground">
            Compare Ada County real estate market data by zip code
          </p>
        </div>

        {/* Controls */}
        <div className="grid gap-6 md:grid-cols-2">
          <ZipCodeSelector selected={zipCodes} onChange={setZipCodes} />
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center rounded-lg border bg-card p-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading market data...</span>
          </div>
        )}

        {/* Summary Cards */}
        {!loading && data.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard title="Total Closed Sales" value={formatNumber(totalClosed)} />
              <MetricCard title="Avg Median Price" value={formatCurrency(avgMedianPrice)} />
              <MetricCard title="Avg Days on Market" value={formatNumber(Math.round(avgDaysOnMarket))} />
              <MetricCard title="Total Pending" value={formatNumber(totalPending)} />
            </div>

            {/* Export Button */}
            <div className="flex justify-end">
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </div>

            {/* Comparison Table */}
            <ComparisonTable data={data} />

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              <MetricChart
                data={data}
                metric="medianSalePrice"
                title="Median Sale Price by Zip Code"
              />
              <MetricChart
                data={data}
                metric="closedVolume"
                title="Closed Volume by Zip Code"
              />
              <MetricChart
                data={data}
                metric="avgPricePerSqft"
                title="Average Price per Sqft"
              />
              <MetricChart
                data={data}
                metric="medianDaysOnMarket"
                title="Median Days on Market"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
