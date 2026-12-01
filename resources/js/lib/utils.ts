import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function slugify(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
}

/** Label ringkasan yang juga dipakai sebagai baris detail_items. */
export const ACTIVITY_SUMMARY_LABELS = [
    'Lokasi',
    'Start Program',
    'Luasan Lahan',
    'Total Hasil Panen',
    'Jumlah PM',
] as const;

export function isActivitySummaryLine(line: string): boolean {
    return ACTIVITY_SUMMARY_LABELS.some(
        (label) =>
            line.startsWith(`${label}:`) || line.startsWith(`${label} :`),
    );
}

/** Ambil nilai dari baris "Label: nilai" pada detail_items. */
export function activityDetailValue(
    items: string[] | null | undefined,
    label: string,
    fallback = '',
): string {
    const prefix = `${label}:`;
    const alternatePrefix = `${label} :`;
    const line = (items ?? []).find(
        (item) => item.startsWith(prefix) || item.startsWith(alternatePrefix),
    );

    if (!line) {
        return fallback;
    }

    const value = line.replace(prefix, '').replace(alternatePrefix, '').trim();

    return value === '' ? fallback : value;
}
