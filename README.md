# IMLS Market Comparison Tool

A Next.js web application for comparing Ada County real estate market data from the Intermountain MLS (IMLS) by zip code.

## Features

- **Multi-Zip Code Comparison**: Compare unlimited zip codes side-by-side
- **Flexible Date Ranges**: Custom date selection with preset options
- **8 Key Metrics**:
  - Median Sale Price
  - Price per Square Foot
  - Days on Market
  - Closed Volume
  - Pending Volume
  - New Listing Volume
  - Sold/List Ratio
  - Cancelled Listings
- **Interactive Visualizations**: Bar charts for visual comparison
- **Data Export**: Export comparison data to CSV
- **Real-time Data**: Direct connection to DataBricks for live market data

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- DataBricks access with SQL warehouse credentials

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd imls-market-comparison
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Setup environment variables**:

   Create a `.env.local` file in the project root:
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your DataBricks credentials:
   ```env
   DATABRICKS_HOST=compass-product-data-engineering.cloud.databricks.com
   DATABRICKS_PATH=/sql/1.0/warehouses/a5e694153a0d5e8c
   DATABRICKS_TOKEN=your_databricks_token_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

   **Important**: Never commit `.env.local` to version control. Your DataBricks token should be kept secret.

## Getting Your DataBricks Token

1. Log into DataBricks at: https://compass-product-data-engineering.cloud.databricks.com
2. Click your profile icon in the top right
3. Go to "User Settings"
4. Navigate to "Access Tokens"
5. Click "Generate New Token"
6. Give it a comment (e.g., "IMLS Market Comparison App")
7. Set expiration as needed
8. Copy the generated token and paste it in `.env.local`

## Development

Run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Usage

### Selecting Zip Codes

1. Click the "Search zip codes..." input
2. Start typing a zip code or browse the dropdown
3. Click on a zip code to add it
4. Selected zip codes appear as chips below the input
5. Click the X on any chip to remove it

### Choosing Date Ranges

**Preset Options**:
- **Current Month vs Prior Month**: Compare the last two months
- **Current Month vs Year Ago**: Year-over-year comparison
- **Trailing 12 Months**: Full year view

**Custom Date Range**:
- Use the Start Date and End Date inputs
- Select any custom date range for analysis

### Viewing Results

- **Summary Cards**: Quick overview of aggregated metrics
- **Comparison Table**: Side-by-side comparison of all zip codes
- **Charts**: Visual comparison with bar charts for each metric
- **Export**: Download results as CSV for further analysis

## Project Structure

```
imls-market-comparison/
├── app/
│   ├── api/
│   │   └── market-data/
│   │       └── route.ts          # API endpoint for DataBricks queries
│   ├── layout.tsx                # Root layout with metadata
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/
│   ├── Dashboard.tsx             # Main dashboard component
│   ├── ZipCodeSelector.tsx       # Zip code multi-select input
│   ├── DateRangePicker.tsx       # Date range selection
│   ├── MetricCard.tsx            # Individual metric display
│   ├── ComparisonTable.tsx       # Data table
│   └── MetricChart.tsx           # Chart visualizations
├── lib/
│   ├── databricks.ts             # DataBricks connection utilities
│   ├── queries.ts                # SQL query builders
│   └── utils.ts                  # Helper functions
├── types/
│   └── market-data.ts            # TypeScript interfaces
├── .env.example                  # Environment variable template
├── .env.local                    # Your local environment (not in git)
└── README.md
```

## API Reference

### GET /api/market-data

Fetches market data for specified zip codes and date range.

**Query Parameters**:
- `zipCodes` (required): Comma-separated list of zip codes
- `startDate` (required): Start date in YYYY-MM-DD format
- `endDate` (required): End date in YYYY-MM-DD format
- `compareMode` (optional): 'month-over-month', 'year-over-year', or 'custom'

**Example**:
```
/api/market-data?zipCodes=83702,83704,83716&startDate=2026-04-01&endDate=2026-05-19&compareMode=custom
```

**Response**:
```json
{
  "data": [
    {
      "zipCode": "83702",
      "medianSalePrice": 565000,
      "avgPricePerSqft": 285.5,
      "medianDaysOnMarket": 15,
      "closedVolume": 42,
      "pendingVolume": 18,
      "newListingVolume": 35,
      "soldListRatio": 98.5,
      "cancelledListings": 3
    }
  ],
  "metadata": {
    "dateRange": {
      "start": "2026-04-01",
      "end": "2026-05-19"
    },
    "compareMode": "custom",
    "timestamp": "2026-05-19T10:30:00.000Z"
  }
}
```

## Data Source

This application queries data from the Intermountain MLS (IMLS) via DataBricks:
- **Catalog**: `main`
- **Schema**: `silver_mls`
- **Table**: `listing_idaho_imls`
- **County Filter**: Ada County only
- **Property Type**: Single Family Residential

## Building for Production

```bash
npm run build
npm start
```

## Deployment

This application can be deployed to any platform that supports Next.js:

- **Vercel** (recommended): `vercel deploy`
- **Docker**: Build and run in a container
- **AWS/GCP/Azure**: Deploy to cloud platforms

**Remember**: Always set your environment variables in the deployment platform's settings.

## Troubleshooting

### "Failed to connect to DataBricks"

- Verify your DataBricks credentials in `.env.local`
- Check that the warehouse is running
- Ensure your token hasn't expired

### "No data available"

- Verify the zip codes are in Ada County
- Check the date range includes recent data
- Ensure the selected date range is valid (start before end)

### Charts not displaying

- Check browser console for errors
- Ensure data is being returned from the API
- Verify Recharts is installed: `npm install recharts`

## License

MIT

## Support

For issues or questions:
- Check the GitHub Issues page
- Review DataBricks connection documentation
- Verify environment variable setup

## Contributors

Built with Next.js, React, TypeScript, Tailwind CSS, and Recharts.
