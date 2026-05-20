import { MarketMetrics } from '@/types/market-data';
import { executeQuery } from './databricks';

interface RawMetricRow {
  postal_code: string;
  closed_volume: number;
  median_sale_price: number | null;
  avg_price_per_sqft: number | null;
  median_dom: number | null;
  sold_list_ratio: number | null;
  pending_volume: number;
  new_listing_volume: number;
  cancelled_listings: number;
}

export function buildMarketDataQuery(
  zipCodes: string[],
  startDate: string,
  endDate: string
): string {
  const zipCodeList = zipCodes.map(zip => `'${zip}'`).join(', ');

  return `
WITH base_data AS (
  SELECT
    postal_code,
    close_price,
    list_price,
    living_area,
    close_date,
    listing_contract_date,
    modification_timestamp,
    standard_status,
    DATEDIFF(CAST(close_date AS DATE), CAST(listing_contract_date AS DATE)) as days_on_market
  FROM main.silver_mls.listing_idaho_imls
  WHERE county_or_parish = 'Ada'
    AND postal_code IN (${zipCodeList})
    AND property_type = 'Residential'
    AND (property_sub_type LIKE '%Single Family%' OR property_sub_type = 'Single Family Residence')
    AND (
      (standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}')
      OR (standard_status IN ('Pending', 'Active Under Contract') AND modification_timestamp BETWEEN '${startDate}' AND '${endDate}')
      OR (standard_status IN ('Cancelled', 'Expired', 'Withdrawn') AND modification_timestamp BETWEEN '${startDate}' AND '${endDate}')
      OR (listing_contract_date BETWEEN '${startDate}' AND '${endDate}')
    )
)
SELECT
  postal_code,
  -- Closed sales metrics
  CAST(COUNT(CASE WHEN standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}' THEN 1 END) AS INT) as closed_volume,
  MEDIAN(CASE WHEN standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}' AND CAST(close_price AS DOUBLE) > 0
      THEN CAST(close_price AS DOUBLE) END) as median_sale_price,
  AVG(CASE WHEN standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}'
           AND CAST(living_area AS DOUBLE) > 0 AND CAST(close_price AS DOUBLE) > 0
      THEN CAST(close_price AS DOUBLE) / CAST(living_area AS DOUBLE) END) as avg_price_per_sqft,
  MEDIAN(CASE WHEN standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}'
              AND days_on_market > 0
      THEN days_on_market END) as median_dom,
  AVG(CASE WHEN standard_status IN ('Closed', 'Sold') AND close_date BETWEEN '${startDate}' AND '${endDate}'
           AND CAST(list_price AS DOUBLE) > 0 AND CAST(close_price AS DOUBLE) > 0
      THEN CAST(close_price AS DOUBLE) / CAST(list_price AS DOUBLE) * 100 END) as sold_list_ratio,
  -- Other volumes
  CAST(COUNT(CASE WHEN standard_status IN ('Pending', 'Active Under Contract') THEN 1 END) AS INT) as pending_volume,
  CAST(COUNT(CASE WHEN listing_contract_date BETWEEN '${startDate}' AND '${endDate}' THEN 1 END) AS INT) as new_listing_volume,
  CAST(COUNT(CASE WHEN standard_status IN ('Cancelled', 'Expired', 'Withdrawn') THEN 1 END) AS INT) as cancelled_listings
FROM base_data
GROUP BY postal_code
ORDER BY postal_code
  `.trim();
}

export async function getMarketData(
  zipCodes: string[],
  startDate: string,
  endDate: string
): Promise<MarketMetrics[]> {
  if (!zipCodes || zipCodes.length === 0) {
    throw new Error('At least one zip code is required');
  }

  const query = buildMarketDataQuery(zipCodes, startDate, endDate);

  try {
    const results = await executeQuery<RawMetricRow>(query);

    // Transform database results to MarketMetrics format
    return results.map((row) => ({
      zipCode: row.postal_code,
      medianSalePrice: row.median_sale_price,
      avgPricePerSqft: row.avg_price_per_sqft,
      medianDaysOnMarket: row.median_dom,
      closedVolume: row.closed_volume || 0,
      pendingVolume: row.pending_volume || 0,
      newListingVolume: row.new_listing_volume || 0,
      soldListRatio: row.sold_list_ratio,
      cancelledListings: row.cancelled_listings || 0,
    }));
  } catch (error) {
    console.error('Failed to fetch market data:', error);
    throw new Error('Failed to fetch market data from DataBricks');
  }
}
