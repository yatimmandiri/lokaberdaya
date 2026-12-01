import { Head, Link, router } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import {
    Image as ImageIcon,
    MapPin,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
    Users,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    alertValidationErrors,
    confirmDelete as confirmDeleteAction,
} from '@/lib/sweet-alert';
import type { UmkmRegion } from '@/types/content';

type Props = {
    regions: UmkmRegion[];
};

type SortFilter =
    | 'default'
    | 'az'
    | 'za'
    | 'most_beneficiaries'
    | 'most_images';

export default function AdminUmkm({ regions }: Props) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<SortFilter>('default');

    const totals = useMemo(
        () => ({
            beneficiaries: regions.reduce(
                (total, region) => total + (region.beneficiaries_count ?? 0),
                0,
            ),
            images: regions.reduce(
                (total, region) => total + (region.images_count ?? 0),
                0,
            ),
        }),
        [regions],
    );

    const filteredAndSorted = useMemo(() => {
        const query = search.trim().toLowerCase();

        const result = regions.filter((region) => {
            if (!query) return true;
            const haystack = [region.city, region.description ?? '']
                .join(' ')
                .toLowerCase();
            return haystack.includes(query);
        });

        if (sortBy === 'az') {
            result.sort((a, b) => a.city.localeCompare(b.city));
        } else if (sortBy === 'za') {
            result.sort((a, b) => b.city.localeCompare(a.city));
        } else if (sortBy === 'most_beneficiaries') {
            result.sort(
                (a, b) =>
                    (b.beneficiaries_count ?? 0) - (a.beneficiaries_count ?? 0),
            );
        } else if (sortBy === 'most_images') {
            result.sort(
                (a, b) => (b.images_count ?? 0) - (a.images_count ?? 0),
            );
        } else {
            result.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        }

        return result;
    }, [regions, search, sortBy]);

    const hasActiveFilter = search.trim() !== '' || sortBy !== 'default';

    const remove = async (region: UmkmRegion) => {
        if (
            !(await confirmDeleteAction(
                region.city,
                `Wilayah ${region.city} beserta ${region.beneficiaries_count ?? 0} penerima manfaat dan ${region.images_count ?? 0} gambar akan dihapus permanen.`,
            ))
        ) {
            return;
        }

        router.delete(`/admin/umkm/${region.id}`, {
            preserveScroll: true,
            onError: alertValidationErrors,
        });
    };

    const columns: ColumnDef<UmkmRegion>[] = [
        {
            id: 'city',
            accessorFn: (region) => region.city,
            header: 'Wilayah',
            meta: { className: 'min-w-[260px] max-w-[420px]' },
            cell: ({ row }) => (
                <div>
                    <p className="flex items-center gap-2 font-semibold text-gray-900">
                        <MapPin className="h-4 w-4 shrink-0 text-[#4b552a]" />
                        {row.original.city}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                        {row.original.description ??
                            'Belum ada deskripsi wilayah.'}
                    </p>
                </div>
            ),
        },
        {
            id: 'beneficiaries_count',
            accessorFn: (region) => region.beneficiaries_count ?? 0,
            header: 'Penerima Manfaat',
            cell: ({ row }) => (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-gray-600">
                    <Users className="h-4 w-4 text-gray-400" />
                    {row.original.beneficiaries_count ?? 0} penerima
                </span>
            ),
        },
        {
            id: 'images_count',
            accessorFn: (region) => region.images_count ?? 0,
            header: 'Gambar',
            cell: ({ row }) => (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-gray-600">
                    <ImageIcon className="h-4 w-4 text-gray-400" />
                    {row.original.images_count ?? 0} gambar
                </span>
            ),
        },
        {
            id: 'actions',
            header: 'Aksi',
            enableSorting: false,
            meta: { className: 'w-48 text-right' },
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                    <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/umkm/${row.original.id}/edit`}>
                            <Pencil className="h-4 w-4" /> Edit konten
                        </Link>
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Aksi untuk ${row.original.city}`}
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/admin/umkm/${row.original.id}/beneficiaries`}
                                >
                                    <Users className="h-4 w-4" /> Lihat penerima
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/admin/umkm/${row.original.id}/edit`}
                                >
                                    <Pencil className="h-4 w-4" /> Edit konten
                                    wilayah
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => void remove(row.original)}
                            >
                                <Trash2 className="h-4 w-4" /> Hapus wilayah
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Wilayah UMKM" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Wilayah UMKM
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Kelola wilayah, galeri, penerima manfaat, dan teks
                            halaman publik. Klik &quot;Edit konten&quot; pada
                            wilayah yang ingin diubah.
                        </p>
                    </div>
                    <Button
                        asChild
                        className="bg-[#4b552a] text-white hover:bg-[#3a4220]"
                    >
                        <Link href="/admin/umkm/create">
                            <Plus className="h-4 w-4" /> Tambah Wilayah
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                        {
                            label: 'Total wilayah',
                            value: regions.length,
                            icon: MapPin,
                        },
                        {
                            label: 'Total penerima manfaat',
                            value: totals.beneficiaries,
                            icon: Users,
                        },
                        {
                            label: 'Total gambar galeri',
                            value: totals.images,
                            icon: ImageIcon,
                        },
                    ].map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eff5da] text-[#4b552a]">
                                <Icon className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-500">{label}</p>
                                <p className="text-xl font-semibold text-gray-900">
                                    {value}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <DataTable
                    columns={columns}
                    data={filteredAndSorted}
                    totalCount={regions.length}
                    minWidthClass="min-w-[700px]"
                    stickyHeader
                    emptyMessage={
                        regions.length === 0
                            ? 'Belum ada wilayah UMKM.'
                            : 'Tidak ada wilayah yang cocok dengan filter/pencarian.'
                    }
                    search={{
                        value: search,
                        onChange: setSearch,
                        placeholder: 'Cari nama kota atau deskripsi wilayah...',
                    }}
                    toolbar={
                        <>
                            <select
                                aria-label="Urutkan wilayah"
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(event.target.value as SortFilter)
                                }
                                className="h-10 rounded-lg border border-gray-300 bg-white px-3 pr-8 text-sm text-gray-700 transition outline-none hover:bg-gray-50 focus:border-[#4b552a] focus:ring-1 focus:ring-[#4b552a]"
                            >
                                <option value="default">Default</option>
                                <option value="az">Nama Kota (A-Z)</option>
                                <option value="za">Nama Kota (Z-A)</option>
                                <option value="most_beneficiaries">
                                    Penerima Terbanyak
                                </option>
                                <option value="most_images">
                                    Gambar Terbanyak
                                </option>
                            </select>

                            {hasActiveFilter && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-10"
                                    onClick={() => {
                                        setSearch('');
                                        setSortBy('default');
                                    }}
                                >
                                    <X className="h-4 w-4" /> Reset
                                </Button>
                            )}
                        </>
                    }
                />
            </div>
        </>
    );
}
