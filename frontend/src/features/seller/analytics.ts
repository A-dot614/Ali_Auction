import type { MetricPoint } from '../../types/api';

/** Normalize the additive analytics series into rows for a dependency-free bar table. */
export function toMetricPoints(value: unknown): MetricPoint[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is Record<string, unknown> => item !== null && typeof item === 'object')
      .map((item) => ({
        label: String(item.label ?? item.name ?? item.month ?? item.title ?? '—'),
        value: Number(
          item.value ??
            item.gmv_minor ??
            item.hammer_price_minor ??
            item.bid_count ??
            item.count ??
            item.orders ??
            item.total ??
            0,
        ),
      }));
  }

  if (value && typeof value === 'object') {
    const series = value as { labels?: unknown[]; values?: unknown[] };

    if (Array.isArray(series.labels) && Array.isArray(series.values)) {
      return series.labels.map((label, index) => ({
        label: String(label),
        value: Number(series.values?.[index] ?? 0),
      }));
    }

    return Object.entries(value)
      .filter(([, amount]) => typeof amount === 'number')
      .map(([label, amount]) => ({ label, value: Number(amount) }));
  }

  return [];
}
