import { Head, Link } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { ArrowLeft, ChevronRight, Pencil, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { Button } from '@/components/ui/button';
import type {
    BeneficiaryStatus,
    Gender,
    UmkmBeneficiary,
    UmkmRegion,
} from '@/types/content';

type Props = {
    region: Pick<UmkmRegion, 'id' | 'city' | 'description'>;
    beneficiaries: UmkmBeneficiary[];
};

type TextField =
    | 'nik'
    | 'name'
    | 'program'
    | 'birth_place'
    | 'address'
    | 'regency'
    | 'province'
    | 'postal_code';

const statusLabels: Record<BeneficiaryStatus, string> = {
    yatim: 'Yatim',
    dhuafa: 'Dhuafa',
};

const statusTone: Record<BeneficiaryStatus, string> = {
    yatim: 'bg-amber-50 text-amber-700',
    dhuafa: 'bg-emerald-50 text-emerald-700',
};

const genderLabels: Record<Gender, string> = {
    'laki-laki': 'Laki-laki',
    perempuan: 'Perempuan',
};

const searchableFields: (keyof UmkmBeneficiary)[] = [
    'nik',
    'name',
    'program',
    'status',
    'recipient_year',
    'exit_year',
    'birth_place',
    'birth_date',
    'gender',
    'address',
    'regency',
    'province',
    'postal_code',
];

const display = (value: string | null | undefined): string =>
    value?.trim() ? value : '—';

const formatDate = (value: string | null): string => {
    if (!value) return '—';

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
};

const textColumn = (
    id: TextField,
    header: string,
    className = 'min-w-[150px]',
): ColumnDef<UmkmBeneficiary> => ({
    id,
    accessorFn: (beneficiary) => beneficiary[id] ?? '',
    header,
    meta: { className },
    cell: ({ getValue }) => (
        <span className="whitespace-nowrap text-gray-700">
            {display(getValue<string>())}
        </span>
    ),
});

function DetailItem({
    label,
    value,
}: {
    label: string;
    value: string | null | undefined;
}) {
    return (
        <div>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-sm text-gray-800">{display(value)}</dd>
        </div>
    );
}

export default function AdminUmkmBeneficiaries({
    region,
    beneficiaries,
}: Props) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'' | BeneficiaryStatus>(
        '',
    );

    const statusCounts = useMemo(
        () =>
            (Object.keys(statusLabels) as BeneficiaryStatus[]).reduce(
                (counts, status) => ({
                    ...counts,
                    [status]: beneficiaries.filter(
                        (beneficiary) => beneficiary.status === status,
                    ).length,
                }),
                {} as Record<BeneficiaryStatus, number>,
            ),
        [beneficiaries],
    );

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();

        return beneficiaries.filter((beneficiary) => {
            if (statusFilter && beneficiary.status !== statusFilter) {
                return false;
            }

            if (!query) return true;

            const haystack = [
                ...searchableFields.map((field) =>
                    String(beneficiary[field] ?? ''),
                ),
                beneficiary.status ? statusLabels[beneficiary.status] : '',
                beneficiary.gender ? genderLabels[beneficiary.gender] : '',
            ]
                .join(' ')
                .toLowerCase();

            return haystack.includes(query);
        });
    }, [beneficiaries, search, statusFilter]);

    const hasActiveFilter = search.trim() !== '' || statusFilter !== '';

    const columns: ColumnDef<UmkmBeneficiary>[] = [
        {
            id: 'no',
            header: 'No',
            enableSorting: false,
            meta: { className: 'w-12' },
            cell: ({ row }) => (
                <span className="text-gray-500">{row.index + 1}</span>
            ),
        },
        textColumn('nik', 'NIK', 'min-w-[170px]'),
        textColumn('name', 'Nama Sesuai KTP', 'min-w-[200px]'),
        textColumn('program', 'Bidang Program', 'min-w-[160px]'),
        {
            id: 'status',
            accessorFn: (beneficiary) => beneficiary.status ?? '',
            header: 'Status',
            meta: { className: 'min-w-[120px]' },
            cell: ({ getValue }) => {
                const status = getValue<BeneficiaryStatus | ''>();

                if (!status) return <span className="text-gray-400">—</span>;

                return (
                    <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${statusTone[status]}`}
                    >
                        {statusLabels[status]}
                    </span>
                );
            },
        },
        {
            id: 'recipient_year',
            accessorFn: (beneficiary) =>
                beneficiary.recipient_year === null
                    ? ''
                    : String(beneficiary.recipient_year),
            header: 'Tahun Penerima',
            meta: { className: 'min-w-[140px]' },
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-gray-700">
                    {display(getValue<string>())}
                </span>
            ),
        },
        {
            id: 'exit_year',
            accessorFn: (beneficiary) =>
                beneficiary.exit_year === null
                    ? ''
                    : String(beneficiary.exit_year),
            header: 'Tahun Exit',
            meta: { className: 'min-w-[120px]' },
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-gray-700">
                    {display(getValue<string>())}
                </span>
            ),
        },
        {
            id: 'birth',
            accessorFn: (beneficiary) => beneficiary.birth_date ?? '',
            header: 'Tempat / Tanggal Lahir',
            meta: { className: 'min-w-[180px]' },
            cell: ({ row }) => (
                <div className="text-gray-700">
                    <span className="block whitespace-nowrap">
                        {display(row.original.birth_place)}
                    </span>
                    <span className="block text-xs whitespace-nowrap text-gray-500">
                        {formatDate(row.original.birth_date)}
                    </span>
                </div>
            ),
        },
        {
            id: 'gender',
            accessorFn: (beneficiary) => beneficiary.gender ?? '',
            header: 'Jenis Kelamin',
            meta: { className: 'min-w-[120px]' },
            cell: ({ getValue }) => {
                const gender = getValue<Gender | ''>();

                return (
                    <span className="whitespace-nowrap text-gray-700">
                        {gender ? genderLabels[gender] : '—'}
                    </span>
                );
            },
        },
        {
            id: 'address_summary',
            accessorFn: (beneficiary) => beneficiary.address ?? '',
            header: 'Alamat',
            meta: { className: 'min-w-[240px] max-w-[320px]' },
            cell: ({ row }) => {
                const beneficiary = row.original;
                const address = [beneficiary.address, beneficiary.regency]
                    .filter(Boolean)
                    .join(', ');

                return (
                    <span className="line-clamp-2 text-gray-700">
                        {display(address)}
                    </span>
                );
            },
        },
        {
            id: 'detail',
            header: 'Detail',
            enableSorting: false,
            meta: { className: 'w-12 text-right' },
            cell: ({ row }) => (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={
                        row.getIsExpanded()
                            ? 'Tutup detail penerima'
                            : 'Lihat detail penerima'
                    }
                    onClick={row.getToggleExpandedHandler()}
                >
                    <ChevronRight
                        className={`h-4 w-4 transition-transform ${
                            row.getIsExpanded() ? 'rotate-90' : ''
                        }`}
                    />
                </Button>
            ),
        },
    ];

    return (
        <>
            <Head title={`Penerima Manfaat - ${region.city}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href="/admin/umkm"
                            className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#4b552a]"
                        >
                            <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
                            wilayah
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Penerima Manfaat: {region.city}
                        </h1>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            <Users className="h-4 w-4 text-gray-400" />
                            {beneficiaries.length} penerima manfaat. Klik ikon
                            panah pada baris untuk melihat data lengkap.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(
                                Object.keys(statusLabels) as BeneficiaryStatus[]
                            ).map((status) => (
                                <span
                                    key={status}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[status]}`}
                                >
                                    {statusLabels[status]}:{' '}
                                    {statusCounts[status]}
                                </span>
                            ))}
                        </div>
                    </div>
                    <Button asChild variant="outline" className="bg-white">
                        <Link href={`/admin/umkm/${region.id}/edit`}>
                            <Pencil className="h-4 w-4" /> Edit Wilayah &amp;
                            Penerima
                        </Link>
                    </Button>
                </div>

                <DataTable
                    columns={columns}
                    data={filtered}
                    getRowId={(beneficiary) => String(beneficiary.id)}
                    totalCount={beneficiaries.length}
                    minWidthClass="min-w-[1400px]"
                    stickyHeader
                    stickyFirstColumn
                    pageSizeOptions={[10, 25, 50, 100]}
                    initialPageSize={10}
                    emptyMessage={
                        beneficiaries.length === 0 ? (
                            <div className="flex flex-col items-center gap-3">
                                <span>
                                    Belum ada penerima manfaat untuk wilayah
                                    ini.
                                </span>
                                <Button asChild variant="outline" size="sm">
                                    <Link
                                        href={`/admin/umkm/${region.id}/edit`}
                                    >
                                        <Pencil className="mr-1 h-4 w-4" />
                                        Tambah penerima manfaat
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            'Tidak ada penerima yang cocok dengan filter/pencarian.'
                        )
                    }
                    search={{
                        value: search,
                        onChange: setSearch,
                        placeholder:
                            'Cari NIK, nama, program, alamat, status, atau tahun...',
                    }}
                    toolbar={
                        <>
                            <select
                                aria-label="Filter status penerima"
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(
                                        event.target.value as
                                            | ''
                                            | BeneficiaryStatus,
                                    )
                                }
                                className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 transition outline-none hover:bg-gray-50 focus:border-[#4b552a] focus:ring-1 focus:ring-[#4b552a]"
                            >
                                <option value="">Semua Status</option>
                                {Object.entries(statusLabels).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>

                            {hasActiveFilter && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-10"
                                    onClick={() => {
                                        setSearch('');
                                        setStatusFilter('');
                                    }}
                                >
                                    Reset
                                </Button>
                            )}
                        </>
                    }
                    renderExpandedRow={(beneficiary) => (
                        <div className="p-5">
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                <div>
                                    <p className="mb-3 border-b border-gray-200 pb-2 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                        Identitas &amp; Program
                                    </p>
                                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                                        <DetailItem
                                            label="Nama Sesuai KTP"
                                            value={beneficiary.name}
                                        />
                                        <DetailItem
                                            label="NIK"
                                            value={beneficiary.nik}
                                        />
                                        <DetailItem
                                            label="Bidang Program"
                                            value={beneficiary.program}
                                        />
                                        <DetailItem
                                            label="Status"
                                            value={
                                                beneficiary.status
                                                    ? statusLabels[
                                                          beneficiary.status
                                                      ]
                                                    : null
                                            }
                                        />
                                        <DetailItem
                                            label="Tahun Penerima"
                                            value={
                                                beneficiary.recipient_year ===
                                                null
                                                    ? null
                                                    : String(
                                                          beneficiary.recipient_year,
                                                      )
                                            }
                                        />
                                        <DetailItem
                                            label="Tahun Exit"
                                            value={
                                                beneficiary.exit_year === null
                                                    ? null
                                                    : String(
                                                          beneficiary.exit_year,
                                                      )
                                            }
                                        />
                                    </dl>
                                </div>

                                <div>
                                    <p className="mb-3 border-b border-gray-200 pb-2 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                        Tempat Lahir
                                    </p>
                                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                                        <DetailItem
                                            label="Tempat Lahir"
                                            value={beneficiary.birth_place}
                                        />
                                        <DetailItem
                                            label="Tanggal Lahir"
                                            value={formatDate(
                                                beneficiary.birth_date,
                                            )}
                                        />
                                        <DetailItem
                                            label="Jenis Kelamin"
                                            value={
                                                beneficiary.gender
                                                    ? genderLabels[
                                                          beneficiary.gender
                                                      ]
                                                    : null
                                            }
                                        />
                                    </dl>
                                </div>

                                <div>
                                    <p className="mb-3 border-b border-gray-200 pb-2 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                        Alamat Lengkap
                                    </p>
                                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                                        <DetailItem
                                            label="Alamat"
                                            value={beneficiary.address}
                                        />
                                        <DetailItem
                                            label="Kota/Kabupaten"
                                            value={beneficiary.regency}
                                        />
                                        <DetailItem
                                            label="Provinsi"
                                            value={beneficiary.province}
                                        />
                                        <DetailItem
                                            label="Kode Pos (Opsional)"
                                            value={beneficiary.postal_code}
                                        />
                                    </dl>
                                </div>
                            </div>
                        </div>
                    )}
                />
            </div>
        </>
    );
}
