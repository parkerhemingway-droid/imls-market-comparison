import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | null): string {
  if (value === null || value === undefined) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null): string {
  if (value === null || value === undefined) return 'N/A';
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercentage(value: number | null): string {
  if (value === null || value === undefined) return 'N/A';
  return `${value.toFixed(1)}%`;
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function getMonthAgo(date: Date): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() - 1);
  return result;
}

export function getYearAgo(date: Date): Date {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() - 1);
  return result;
}

export function getStartOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getEndOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

// Ada County zip codes
export const ADA_COUNTY_ZIP_CODES = [
  '83616', // Eagle
  '83646', // Meridian
  '83642', // Meridian
  '83687', // Star
  '83702', // Boise
  '83703', // Boise
  '83704', // Boise
  '83705', // Boise
  '83706', // Boise
  '83709', // Boise
  '83712', // Boise
  '83713', // Boise
  '83714', // Boise
  '83716', // Boise
  '83702', // Garden City
  '83634', // Kuna
];
