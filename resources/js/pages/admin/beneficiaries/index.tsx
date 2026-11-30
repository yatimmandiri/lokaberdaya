import { Head, router, useForm, usePage } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import {
    ArrowUpRight,
    Calendar,
    Download,
    FileSpreadsheet,
    FileUp,
    MapPin,
    Trash2,
    TrendingUp,
    Upload,
    Users,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

type BeneficiaryRow = {
    id: number;
    nama_lengkap: string;
    nik_sensor: string;
    alamat: string | null;
    status_ekonomi: string;
    titik_pemberdayaan: string;
    penanggung_jawab: string;
    tahun_program: number;
};

type PerTahun = { tahun: number; total: number };
type PerStatus = { status: string; total: number };
type PerTitik = { titik: string; total: number };

type Stats = {
    total_penerima: number;
    total_titik: number;
    total_tahun: number;
    per_tahun: PerTahun[];
    per_status: PerStatus[];
    per_titik: PerTitik[];
};

type Filters = {
    tahun: string;
    titik: string;
    status: string;
};

type FilterOptions = {
    tahun: number[];
    titik: string[];
    status: string[];
};

type Props = {
    beneficiaries: BeneficiaryRow[];
    stats: Stats;
    filters: Filters;
    filterOptions: FilterOptions;
};

type FlashMessages = {
    success?: string;
    error?: string;
    skipped?: string[];
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

const statusColors: Record<string, string> = {
    rendah: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    menengah: 'bg-amber-50 text-amber-700 border-amber-200',
    tinggi: 'bg-sky-50 text-sky-700 border-sky-200',
};

function statusBadgeClass(status: string): string {
    return (
        statusColors[status.toLowerCase()] ??
        'bg-gray-50 text-gray-700 border-gray-200'
    );
}

/** Progress-bar color by index */
const barColors = [
    'bg-[#4b552a]',
    'bg-[#6b7a3a]',
    'bg-[#8ba04e]',
    'bg-[#9c8e4d]',
    'bg-[#b5a86a]',
    'bg-[#ccc4a0]',
];

/* ------------------------------------------------------------------ */
/*  Stat Card (like the reference hero card)                          */
/* ------------------------------------------------------------------ */

function StatCard({
    value,
    label,
    icon: Icon,
    accent = false,
}: {
    value: number;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    accent?: boolean;
}) {
    return (
        <div
            className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                accent
                    ? 'border-[#4b552a]/30 bg-[#4b552a] text-white'
                    : 'border-gray-200/80 bg-white text-gray-900'
            }`}
        >
            {/* decorative blob */}
            <div
                className={`pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full ${
                    accent ? 'bg-white/8' : 'bg-[#eff5da]/60'
                }`}
            />
            <div className="relative flex items-start justify-between">
                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        accent
                            ? 'bg-white/15 text-white'
                            : 'bg-[#eff5da] text-[#4b552a]'
                    }`}
                >
                    <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight
                    className={`h-4 w-4 ${accent ? 'text-white/40' : 'text-gray-300'}`}
                />
            </div>
            <p className="relative mt-4 text-3xl font-bold tracking-tight tabular-nums">
                {value.toLocaleString('id-ID')}
            </p>
            <p
                className={`relative mt-1 text-sm font-medium ${
                    accent ? 'text-[#f7ffda]/80' : 'text-gray-500'
                }`}
            >
                {label}
            </p>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Horizontal Bar Chart (like "Negara Pelanggan" in reference)       */
/* ------------------------------------------------------------------ */

function HorizontalBars({
    title,
    items,
}: {
    title: string;
    items: { label: string; value: number }[];
}) {
    const max = Math.max(...items.map((i) => i.value), 1);

    return (
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
                {title}
            </h3>
            <div className="space-y-3">
                {items.slice(0, 6).map((item, idx) => (
                    <div key={item.label}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 font-medium text-gray-700">
                                <span
                                    className={`inline-block h-2.5 w-2.5 rounded-full ${barColors[idx % barColors.length]}`}
                                />
                                {item.label}
                            </span>
                            <span className="font-semibold tabular-nums text-gray-900">
                                {item.value.toLocaleString('id-ID')}
                            </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${barColors[idx % barColors.length]}`}
                                style={{
                                    width: `${(item.value / max) * 100}%`,
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Year Chart (like "Saluran Penjualan" bar chart in reference)      */
/* ------------------------------------------------------------------ */

function YearBarChart({ data }: { data: PerTahun[] }) {
    const max = Math.max(...data.map((d) => d.total), 1);

    return (
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">
                    Penerima per Tahun
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4b552a]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {data.length} tahun
                </span>
            </div>

            {data.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                    Belum ada data
                </p>
            ) : (
                <div className="flex items-end gap-2">
                    {data.map((d, idx) => {
                        const heightPct = Math.max(
                            (d.total / max) * 100,
                            8,
                        );
                        return (
                            <div
                                key={d.tahun}
                                className="group flex flex-1 flex-col items-center gap-1"
                            >
                                {/* tooltip */}
                                <span className="text-[10px] font-semibold tabular-nums text-gray-500 opacity-0 transition-opacity group-hover:opacity-100">
                                    {d.total.toLocaleString('id-ID')}
                                </span>
                                <div
                                    className={`w-full max-w-10 rounded-t-lg transition-all duration-500 ${
                                        idx === data.length - 1
                                            ? 'bg-[#4b552a]'
                                            : 'bg-[#cfdcae] group-hover:bg-[#8ba04e]'
                                    }`}
                                    style={{ height: `${heightPct}px`, minHeight: 12 }}
                                />
                                <span className="text-[10px] font-medium text-gray-500">
                                    {d.tahun}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Status Ekonomi Donut-like display (like "Sumber Pendapatan")      */
/* ------------------------------------------------------------------ */

function StatusSummary({ data }: { data: PerStatus[] }) {
    const total = data.reduce((sum, d) => sum + d.total, 0) || 1;
    const colors: Record<string, string> = {
        rendah: '#4b552a',
        menengah: '#9c8e4d',
        tinggi: '#6b7a3a',
    };

    return (
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
                Status Ekonomi
            </h3>

            {data.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                    Belum ada data
                </p>
            ) : (
                <>
                    {/* stacked bar */}
                    <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-gray-100">
                        {data.map((d) => (
                            <div
                                key={d.status}
                                className="transition-all duration-500"
                                style={{
                                    width: `${(d.total / total) * 100}%`,
                                    backgroundColor:
                                        colors[d.status.toLowerCase()] ??
                                        '#ccc4a0',
                                }}
                            />
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                        {data.map((d) => (
                            <div
                                key={d.status}
                                className="flex items-center gap-1.5 text-xs"
                            >
                                <span
                                    className="inline-block h-2.5 w-2.5 rounded-full"
                                    style={{
                                        backgroundColor:
                                            colors[d.status.toLowerCase()] ??
                                            '#ccc4a0',
                                    }}
                                />
                                <span className="font-medium text-gray-600">
                                    {d.status}
                                </span>
                                <span className="font-bold tabular-nums text-gray-900">
                                    {d.total.toLocaleString('id-ID')}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Import Modal                                                      */
/* ------------------------------------------------------------------ */

function ImportModal({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const form = useForm<{ file: File | null }>({ file: null });
    const [fileName, setFileName] = useState('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.data.file) return;

        form.post('/admin/beneficiaries/import', {
            forceFormData: true,
            onSuccess: () => {
                onClose();
                form.reset();
                setFileName('');
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileUp className="h-5 w-5 text-[#4b552a]" />
                        Import Data Penerima Manfaat
                    </DialogTitle>
                    <DialogDescription>
                        Upload file Excel (.xlsx, .csv) sesuai template yang
                        disediakan.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit}>
                    <div className="mt-2 space-y-4">
                        {/* drop zone */}
                        <label className="group flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/50 px-6 py-8 transition-colors hover:border-[#4b552a]/40 hover:bg-[#eff5da]/30">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff5da] text-[#4b552a] transition-colors group-hover:bg-[#4b552a] group-hover:text-white">
                                <Upload className="h-5 w-5" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-medium text-gray-700">
                                    {fileName || 'Klik untuk memilih file'}
                                </p>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Format: .xlsx, .xls, .csv
                                </p>
                            </div>
                            <input
                                type="file"
                                className="hidden"
                                accept=".xlsx,.xls,.csv"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    form.setData('file', file);
                                    setFileName(file?.name ?? '');
                                }}
                            />
                        </label>

                        {form.errors.file && (
                            <p className="text-sm text-red-600">
                                {form.errors.file}
                            </p>
                        )}

                        <a
                            href="/admin/beneficiaries/template"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b552a] transition-colors hover:text-[#3a4220]"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Download template Excel
                        </a>
                    </div>

                    <DialogFooter className="mt-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="border-gray-300"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={!form.data.file || form.processing}
                            className="bg-[#4b552a] text-white hover:bg-[#3a4220]"
                        >
                            {form.processing ? 'Mengimport...' : 'Import Data'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                         */
/* ------------------------------------------------------------------ */

export default function BeneficiariesIndex({
    beneficiaries,
    stats,
    filters,
    filterOptions,
}: Props) {
    const flash = usePage().props.flash as FlashMessages | undefined;

    const [importOpen, setImportOpen] = useState(false);
    const [search, setSearch] = useState('');

    // Local search filter
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return beneficiaries;
        return beneficiaries.filter((b) =>
            [b.nama_lengkap, b.nik_sensor, b.titik_pemberdayaan, b.penanggung_jawab]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [beneficiaries, search]);

    // Active filter tags
    const hasActiveFilter =
        filters.tahun !== '' || filters.titik !== '' || filters.status !== '';

    const applyFilter = (key: string, value: string) => {
        router.get(
            '/admin/beneficiaries',
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true },
        );
    };

    const clearFilters = () => {
        router.get(
            '/admin/beneficiaries',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const remove = (row: BeneficiaryRow) => {
        if (
            !window.confirm(
                `Hapus data "${row.nama_lengkap}"? Tindakan ini tidak dapat dibatalkan.`,
            )
        )
            return;
        router.delete(`/admin/beneficiaries/${row.id}`, {
            preserveScroll: true,
        });
    };

    /* -- column defs -- */
    const columns: ColumnDef<BeneficiaryRow>[] = [
        {
            id: 'no',
            header: 'No',
            enableSorting: false,
            cell: ({ row, table }) => {
                const pageIndex =
                    table.getState().pagination.pageIndex;
                const pageSize =
                    table.getState().pagination.pageSize;
                return (
                    <span className="text-gray-400 tabular-nums">
                        {pageIndex * pageSize + row.index + 1}
                    </span>
                );
            },
        },
        {
            id: 'nama_lengkap',
            accessorFn: (r) => r.nama_lengkap,
            header: 'Nama Lengkap',
            cell: ({ row }) => (
                <div>
                    <p className="font-semibold text-gray-900">
                        {row.original.nama_lengkap}
                    </p>
                    {row.original.alamat && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">
                            {row.original.alamat}
                        </p>
                    )}
                </div>
            ),
        },
        {
            id: 'nik_sensor',
            accessorFn: (r) => r.nik_sensor,
            header: 'NIK',
            cell: ({ row }) => (
                <span className="font-mono text-xs tracking-wider text-gray-500">
                    {row.original.nik_sensor}
                </span>
            ),
        },
        {
            id: 'status_ekonomi',
            accessorFn: (r) => r.status_ekonomi,
            header: 'Status Ekonomi',
            cell: ({ row }) => (
                <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(row.original.status_ekonomi)}`}
                >
                    {row.original.status_ekonomi}
                </span>
            ),
        },
        {
            id: 'titik_pemberdayaan',
            accessorFn: (r) => r.titik_pemberdayaan,
            header: 'Titik',
            cell: ({ row }) => (
                <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                    <MapPin className="h-3.5 w-3.5 text-[#4b552a]" />
                    {row.original.titik_pemberdayaan}
                </span>
            ),
        },
        {
            id: 'penanggung_jawab',
            accessorFn: (r) => r.penanggung_jawab,
            header: 'PJ',
            cell: ({ row }) => (
                <span className="text-sm text-gray-600">
                    {row.original.penanggung_jawab}
                </span>
            ),
        },
        {
            id: 'tahun_program',
            accessorFn: (r) => r.tahun_program,
            header: 'Tahun',
            cell: ({ row }) => (
                <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-gray-700">
                    <Calendar className="h-3 w-3 text-gray-400" />
                    {row.original.tahun_program}
                </span>
            ),
        },
        {
            id: 'actions',
            header: '',
            enableSorting: false,
            cell: ({ row }) => (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(row.original)}
                    className="text-gray-400 hover:text-red-600"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            ),
        },
    ];

    return (
        <>
            <Head title="Penerima Manfaat" />

            <div className="min-h-screen bg-gradient-to-b from-[#f7f9f0] to-white">
                <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8 md:py-10">
                    {/* ── Flash messages ── */}
                    {flash?.success && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800">
                            <p className="font-semibold">{flash.success}</p>
                            {flash.skipped && flash.skipped.length > 0 && (
                                <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs text-emerald-700">
                                    {flash.skipped.map((s, i) => (
                                        <li key={i}>{s}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
                            {flash.error}
                        </div>
                    )}

                    {/* ── Header ── */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff5da] px-3 py-1 text-xs font-semibold text-[#4b552a]">
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                Manajemen Data
                            </span>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                                Penerima Manfaat
                            </h1>
                            <p className="mt-1.5 max-w-xl text-sm text-gray-500">
                                Data penerima manfaat program pemberdayaan{' '}
                                <span className="font-medium text-gray-700">
                                    Loka Berdaya Amerta
                                </span>
                                .
                            </p>
                        </div>

                        {/* action buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href="/admin/beneficiaries/template"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                            >
                                <Download className="h-4 w-4" />
                                Template
                            </a>
                            <a
                                href="/admin/beneficiaries/export"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                            >
                                <FileSpreadsheet className="h-4 w-4" />
                                Export
                            </a>
                            <button
                                type="button"
                                onClick={() => setImportOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4b552a] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#3a4220]"
                            >
                                <Upload className="h-4 w-4" />
                                Import Excel
                            </button>
                        </div>
                    </div>

                    {/* ── Stat Cards Row ── */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard
                            value={stats.total_penerima}
                            label="Total Penerima Manfaat"
                            icon={Users}
                            accent
                        />
                        <StatCard
                            value={stats.total_titik}
                            label="Titik Pemberdayaan"
                            icon={MapPin}
                        />
                        <StatCard
                            value={stats.total_tahun}
                            label="Tahun Program"
                            icon={Calendar}
                        />
                    </div>

                    {/* ── Charts Row ── */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <YearBarChart data={stats.per_tahun} />
                        <HorizontalBars
                            title="Penerima per Wilayah"
                            items={stats.per_titik.map((d) => ({
                                label: d.titik,
                                value: d.total,
                            }))}
                        />
                        <StatusSummary data={stats.per_status} />
                    </div>

                    {/* ── Data Table ("Transaksi Terkini" section of reference) ── */}
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">
                                Data Penerima Manfaat
                            </h2>
                            <span className="text-xs font-medium text-gray-400">
                                {beneficiaries.length.toLocaleString('id-ID')}{' '}
                                data
                            </span>
                        </div>

                        <DataTable
                            columns={columns}
                            data={filtered}
                            totalCount={beneficiaries.length}
                            minWidthClass="min-w-[900px]"
                            emptyMessage={
                                beneficiaries.length === 0
                                    ? 'Belum ada data penerima manfaat. Import data melalui file Excel.'
                                    : 'Tidak ada data yang cocok dengan pencarian/filter.'
                            }
                            search={{
                                value: search,
                                onChange: setSearch,
                                placeholder:
                                    'Cari nama, NIK, titik, atau PJ...',
                            }}
                            toolbar={
                                <>
                                    {/* Tahun filter */}
                                    <select
                                        value={filters.tahun}
                                        onChange={(e) =>
                                            applyFilter(
                                                'tahun',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 rounded-lg border border-gray-300 bg-white px-3 pr-8 text-sm text-gray-700 transition outline-none hover:bg-gray-50 focus:border-[#4b552a] focus:ring-1 focus:ring-[#4b552a]"
                                    >
                                        <option value="">Semua Tahun</option>
                                        {filterOptions.tahun.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>

                                    {/* Titik filter */}
                                    <select
                                        value={filters.titik}
                                        onChange={(e) =>
                                            applyFilter(
                                                'titik',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 rounded-lg border border-gray-300 bg-white px-3 pr-8 text-sm text-gray-700 transition outline-none hover:bg-gray-50 focus:border-[#4b552a] focus:ring-1 focus:ring-[#4b552a]"
                                    >
                                        <option value="">Semua Titik</option>
                                        {filterOptions.titik.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>

                                    {/* Status filter */}
                                    <select
                                        value={filters.status}
                                        onChange={(e) =>
                                            applyFilter(
                                                'status',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 rounded-lg border border-gray-300 bg-white px-3 pr-8 text-sm text-gray-700 transition outline-none hover:bg-gray-50 focus:border-[#4b552a] focus:ring-1 focus:ring-[#4b552a]"
                                    >
                                        <option value="">Semua Status</option>
                                        {filterOptions.status.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>

                                    {hasActiveFilter && (
                                        <button
                                            type="button"
                                            onClick={clearFilters}
                                            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                        >
                                            <X className="h-4 w-4" /> Reset
                                        </button>
                                    )}
                                </>
                            }
                        />
                    </div>
                </div>
            </div>

            {/* Import Modal */}
            <ImportModal
                open={importOpen}
                onClose={() => setImportOpen(false)}
            />
        </>
    );
}
