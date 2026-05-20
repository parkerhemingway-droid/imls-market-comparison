'use client';

import React from 'react';
import { formatDate, getMonthAgo, getYearAgo, getStartOfMonth, getEndOfMonth } from '@/lib/utils';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
}

export function DateRangePicker({ startDate, endDate, onChange }: DateRangePickerProps) {
  const presets = [
    {
      label: 'Current Month vs Prior Month',
      onClick: () => {
        const now = new Date();
        const priorMonthStart = getStartOfMonth(getMonthAgo(now));
        const currentMonthEnd = getEndOfMonth(now);
        onChange(formatDate(priorMonthStart), formatDate(currentMonthEnd));
      },
    },
    {
      label: 'Current Month vs Year Ago',
      onClick: () => {
        const now = new Date();
        const yearAgoStart = getStartOfMonth(getYearAgo(now));
        const currentMonthEnd = getEndOfMonth(now);
        onChange(formatDate(yearAgoStart), formatDate(currentMonthEnd));
      },
    },
    {
      label: 'Trailing 12 Months',
      onClick: () => {
        const now = new Date();
        const twelveMonthsAgo = new Date(now);
        twelveMonthsAgo.setMonth(now.getMonth() - 12);
        onChange(formatDate(twelveMonthsAgo), formatDate(now));
      },
    },
  ];

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Date Range</label>

      {/* Preset Buttons */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.label}
            onClick={preset.onClick}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom Date Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => onChange(e.target.value, endDate)}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onChange(startDate, e.target.value)}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}
