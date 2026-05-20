import React from 'react';
import { MarketMetrics } from '@/types/market-data';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';

interface ComparisonTableProps {
  data: MarketMetrics[];
}

export function ComparisonTable({ data }: ComparisonTableProps) {
  if (data.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-8 text-center">
        <p className="text-muted-foreground">No data available. Select zip codes and date range to compare.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="p-4 text-left font-medium">Zip Code</th>
            <th className="p-4 text-right font-medium">Median Price</th>
            <th className="p-4 text-right font-medium">Price/Sqft</th>
            <th className="p-4 text-right font-medium">Days on Market</th>
            <th className="p-4 text-right font-medium">Closed</th>
            <th className="p-4 text-right font-medium">Pending</th>
            <th className="p-4 text-right font-medium">New Listings</th>
            <th className="p-4 text-right font-medium">Sold/List %</th>
            <th className="p-4 text-right font-medium">Cancelled</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.zipCode} className={index % 2 === 0 ? 'bg-background' : 'bg-muted/20'}>
              <td className="p-4 font-medium">{row.zipCode}</td>
              <td className="p-4 text-right">{formatCurrency(row.medianSalePrice)}</td>
              <td className="p-4 text-right">{formatCurrency(row.avgPricePerSqft)}</td>
              <td className="p-4 text-right">{formatNumber(row.medianDaysOnMarket)}</td>
              <td className="p-4 text-right">{formatNumber(row.closedVolume)}</td>
              <td className="p-4 text-right">{formatNumber(row.pendingVolume)}</td>
              <td className="p-4 text-right">{formatNumber(row.newListingVolume)}</td>
              <td className="p-4 text-right">{formatPercentage(row.soldListRatio)}</td>
              <td className="p-4 text-right">{formatNumber(row.cancelledListings)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
