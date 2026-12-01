import { type FormEvent, type ReactNode } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ImageUploadField } from '@/components/admin/image-upload-field';
import { StickySaveBar } from '@/components/admin/sticky-save-bar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    activityDetailValue,
    isActivitySummaryLine,
    slugify,
} from '@/lib/utils';
import { alertValidationErrors, confirmSave } from '@/lib/sweet-alert';
import type { Program, ProgramActivity } from '@/types/content';

type Props = {
    program: Program;
    activity: ProgramActivity | null;
};

type FormSectionProps = {
    title: string;
    description: string;
    children: ReactNode;
};

const labelClass = 'mb-1.5 block';
const textareaClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#4b552a] focus:ring-2 focus:ring-[#4b552a]/30 focus:outline-none';

const summaryFields = [
    {
        key: 'location',
        label: 'Lokasi',
        placeholder: 'Contoh: Desa Sukoanyar, Kabupaten Kediri',
    },
    {
        key: 'start_program',
        label: 'Start Program',
        placeholder: 'Contoh: Sep 2024',
    },
    {
        key: 'land_area',
        label: 'Luasan Lahan',
        placeholder: 'Contoh: 5 Ha',
    },
    {
        key: 'total_harvest',
        label: 'Total Hasil Panen',
        placeholder: 'Contoh: 30 Ton Gabah',
    },
    {
        key: 'beneficiaries',
        label: 'Jumlah PM',
        placeholder: 'Contoh: 13',
    },
] as const;

function FormSection({ title, description, children }: FormSectionProps) {
    return (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 border-b border-gray-100 pb-3">
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                <p className="mt-1 text-sm text-gray-500">{description}</p>
            </div>
            {children}
        </section>
    );
}

export default function AdminProgramActivityEdit({ program, activity }: Props) {
    const isEditing = activity !== null;
    const details = activity?.detail_items ?? [];

    const form = useForm({
        city: activity?.city ?? '',
        category: activity?.category ?? '',
        location: activityDetailValue(details, 'Lokasi'),
        start_program: activityDetailValue(details, 'Start Program'),
        land_area: activityDetailValue(details, 'Luasan Lahan'),
        total_harvest: activityDetailValue(details, 'Total Hasil Panen'),
        beneficiaries: activityDetailValue(details, 'Jumlah PM'),
        extra_details: details
            .filter((line) => !isActivitySummaryLine(line))
            .join('\n'),
        long_description: activity?.long_description ?? '',
        intervention_title: activity?.intervention_title ?? '',
        intervention_description: activity?.intervention_description ?? '',
        testimonial_quote: activity?.testimonial_quote ?? '',
        testimonial_author: activity?.testimonial_author ?? '',
        image: null as File | null,
        remove_image: false,
        testimonial_image: null as File | null,
        remove_testimonial_image: false,
    });

    const submit = async (event: FormEvent) => {
        event.preventDefault();

        if (!(await confirmSave())) {
            return;
        }

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onError: alertValidationErrors,
        };

        if (isEditing) {
            form.put(
                `/admin/programs/${program.id}/activities/${activity.id}`,
                options,
            );

            return;
        }

        form.post(`/admin/programs/${program.id}/activities`, options);
    };

    return (
        <>
            <Head
                title={
                    isEditing
                        ? `Edit Kegiatan - ${activity.city}`
                        : `Tambah Kegiatan - ${program.title}`
                }
            />

            <form onSubmit={submit} className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={`/admin/programs/${program.id}/activities`}
                            className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#4b552a]"
                        >
                            <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
                            kegiatan
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {isEditing
                                ? `Edit Kegiatan: ${activity.city}`
                                : 'Tambah Kegiatan'}
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Program {program.title}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {isEditing && (
                            <a
                                href={`/program/${program.slug}/${slugify(activity.city)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#4b552a] hover:text-[#4b552a]"
                            >
                                Lihat di Situs
                                <ExternalLink className="h-4 w-4" />
                            </a>
                        )}
                        <Button type="submit" disabled={form.processing}>
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
                        </Button>
                    </div>
                </div>

                <div className="rounded-xl border border-[#4b552a]/20 bg-[#4b552a]/5 px-5 py-4 text-sm text-[#4b552a]">
                    Isi bagian di bawah sesuai tampilan halaman publik. Semua
                    perubahan akan langsung terlihat setelah disimpan.
                </div>

                <FormSection
                    title="Identitas Kegiatan"
                    description="Judul, kategori, gambar utama, dan penjelasan yang tampil di bagian atas halaman."
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <Label className={labelClass}>Kota / Wilayah</Label>
                            <Input
                                value={form.data.city}
                                onChange={(event) =>
                                    form.setData('city', event.target.value)
                                }
                                className="bg-white"
                                required
                            />
                            {form.errors.city && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.city}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className={labelClass}>Kategori</Label>
                            <Input
                                value={form.data.category}
                                onChange={(event) =>
                                    form.setData('category', event.target.value)
                                }
                                placeholder="Contoh: Fattening / Breeding"
                                className="bg-white"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Dipakai untuk memisahkan kegiatan peternakan.
                            </p>
                        </div>

                        <ImageUploadField
                            id="image"
                            label="Gambar Kegiatan"
                            value={form.data.image}
                            onChange={(file) => {
                                form.setData('image', file);

                                if (file) {
                                    form.setData('remove_image', false);
                                }
                            }}
                            currentUrl={activity?.image_url}
                            error={form.errors.image}
                            help="Tampil di bagian atas halaman detail. Klik Hapus untuk menghapus gambar, atau pilih file baru untuk menggantinya."
                            full
                            removing={form.data.remove_image}
                            onRemove={(value) =>
                                form.setData('remove_image', value)
                            }
                        />

                        <div className="md:col-span-2">
                            <Label className={labelClass}>
                                Penjelasan Lengkap
                            </Label>
                            <textarea
                                value={form.data.long_description}
                                onChange={(event) =>
                                    form.setData(
                                        'long_description',
                                        event.target.value,
                                    )
                                }
                                rows={10}
                                className={textareaClass}
                                placeholder="Tulis penjelasan program. Pisahkan paragraf dengan baris kosong."
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Setiap baris kosong memisahkan paragraf di
                                halaman publik.
                            </p>
                        </div>
                    </div>
                </FormSection>

                <FormSection
                    title="Ringkasan Program"
                    description="Nilai di sini tampil di panel Ringkasan Program dan ikut dihitung pada statistik program."
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {summaryFields.map((field) => (
                            <div key={field.key}>
                                <Label className={labelClass}>
                                    {field.label}
                                </Label>
                                <Input
                                    value={form.data[field.key]}
                                    onChange={(event) =>
                                        form.setData(
                                            field.key,
                                            event.target.value,
                                        )
                                    }
                                    placeholder={field.placeholder}
                                    className="bg-white"
                                />
                            </div>
                        ))}
                    </div>
                </FormSection>

                <FormSection
                    title="Detail Tambahan"
                    description="Poin lain di luar ringkasan yang ingin ditampilkan pada halaman program."
                >
                    <Label className={labelClass}>
                        Poin Detail (satu poin per baris)
                    </Label>
                    <textarea
                        value={form.data.extra_details}
                        onChange={(event) =>
                            form.setData('extra_details', event.target.value)
                        }
                        rows={5}
                        className={textareaClass}
                        placeholder={
                            'Contoh: Mitra pelaksana: Kelompok Tani Mandiri'
                        }
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Baris dengan label ringkasan (misalnya “Lokasi:” atau
                        “Jumlah PM:”) akan diabaikan. Gunakan kolom Ringkasan
                        Program untuk mengubahnya.
                    </p>
                </FormSection>

                <FormSection
                    title="Intervensi"
                    description="Bagian intervensi yang tampil setelah penjelasan lengkap. Kosongkan jika tidak ingin ditampilkan."
                >
                    <div className="space-y-4">
                        <div>
                            <Label className={labelClass}>
                                Judul Intervensi
                            </Label>
                            <Input
                                value={form.data.intervention_title}
                                onChange={(event) =>
                                    form.setData(
                                        'intervention_title',
                                        event.target.value,
                                    )
                                }
                                placeholder="Contoh: Intervensi Indonesia Berdaya"
                                className="bg-white"
                            />
                        </div>

                        <div>
                            <Label className={labelClass}>
                                Penjelasan Intervensi
                            </Label>
                            <textarea
                                value={form.data.intervention_description}
                                onChange={(event) =>
                                    form.setData(
                                        'intervention_description',
                                        event.target.value,
                                    )
                                }
                                rows={6}
                                className={textareaClass}
                                placeholder="Jelaskan skema intervensi dan dampaknya bagi penerima manfaat."
                            />
                        </div>
                    </div>
                </FormSection>

                <FormSection
                    title="Testimoni"
                    description="Kutipan penerima manfaat beserta foto. Kosongkan jika tidak ingin ditampilkan."
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <Label className={labelClass}>Isi Testimoni</Label>
                            <textarea
                                value={form.data.testimonial_quote}
                                onChange={(event) =>
                                    form.setData(
                                        'testimonial_quote',
                                        event.target.value,
                                    )
                                }
                                rows={4}
                                className={textareaClass}
                                placeholder="Tulis kutipan dari penerima manfaat."
                            />
                        </div>

                        <div>
                            <Label className={labelClass}>
                                Nama Penerima Manfaat
                            </Label>
                            <Input
                                value={form.data.testimonial_author}
                                onChange={(event) =>
                                    form.setData(
                                        'testimonial_author',
                                        event.target.value,
                                    )
                                }
                                placeholder="Contoh: Budi Santoso"
                                className="bg-white"
                            />
                        </div>

                        <ImageUploadField
                            id="testimonial_image"
                            label="Foto Penerima Manfaat"
                            value={form.data.testimonial_image}
                            onChange={(file) => {
                                form.setData('testimonial_image', file);

                                if (file) {
                                    form.setData(
                                        'remove_testimonial_image',
                                        false,
                                    );
                                }
                            }}
                            currentUrl={activity?.testimonial_image_url}
                            error={form.errors.testimonial_image}
                            help="Tampil di bagian testimoni. Klik Hapus untuk menghapus foto, atau pilih file baru untuk menggantinya."
                            variant="avatar"
                            removing={form.data.remove_testimonial_image}
                            onRemove={(value) =>
                                form.setData('remove_testimonial_image', value)
                            }
                        />
                    </div>
                </FormSection>

                <StickySaveBar
                    isDirty={form.isDirty}
                    processing={form.processing}
                    submitLabel={
                        isEditing ? 'Simpan Perubahan' : 'Simpan Kegiatan'
                    }
                    cancelHref={`/admin/programs/${program.id}/activities`}
                />
            </form>
        </>
    );
}
