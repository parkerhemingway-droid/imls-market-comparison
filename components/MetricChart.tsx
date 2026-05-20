'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MarketMetrics } from '@/types/market-data';
import { formatCurrency, formatNumber } from '@/lib/utils';

interface MetricChartProps {
  data: MarketMetrics[];
  metric: keyof MarketMetrics;
  title: string;
  formatter?: (value: number) => string;
}

export function MetricChart({ data, metric, title, formatter }: MetricChartProps) {
  const chartData = data.map((item) => ({
    zipCode: item.zipCode,
    value: item[metric] || 0,
  }));

  const defaultFormatter = (value: number) => {
    if (metric === 'medianSalePrice' || metric === 'avgPricePerSqft') {
      return formatCurrency(value);
    }
    return formatNumber(value);
  };

  const valueFormatter = formatter || defaultFormatter;

  return (
    <div className="rounded-lg border bg-card p-6">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="zipCode" />
          <YAxis tickFormatter={(value) => {
            if (metric === 'medianSalePrice' || metric === 'avgPricePerSqft') {
              return `$${(value / 1000).toFixed(0)}k`;
            }
            return value.toString();
          }} />
          <Tooltip formatter={(value) => valueFormatter(Number(value))} />
          <Bar dataKey="value" fill="hsl(var(--primary))" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
