export interface MarketMetrics {
  zipCode: string;
  medianSalePrice: number | null;
  avgPricePerSqft: number | null;
  medianDaysOnMarket: number | null;
  closedVolume: number;
  pendingVolume: number;
  newListingVolume: number;
  soldListRatio: number | null;
  cancelledListings: number;
}

export interface ComparisonRequest {
  zipCodes: string[];
  startDate: string;
  endDate: string;
  compareMode?: 'month-over-month' | 'year-over-year' | 'custom';
}

export interface ComparisonResponse {
  data: MarketMetrics[];
  metadata: {
    dateRange: {
      start: string;
      end: string;
    };
    compareMode: string;
    timestamp: string;
  };
  error?: string;
}

export interface DateRangePreset {
  label: string;
  getValue: () => { startDate: Date; endDate: Date };
}
