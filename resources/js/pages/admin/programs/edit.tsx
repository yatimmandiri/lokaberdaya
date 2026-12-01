import { type FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { ImageUploadField } from '@/components/admin/image-upload-field';
import { StickySaveBar } from '@/components/admin/sticky-save-bar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { alertValidationErrors, confirmSave } from '@/lib/sweet-alert';
import type { Program } from '@/types/content';

type Props = {
    program: Program;
    peternakanSettings?: {
        peternakan_fattening_description: string;
        peternakan_breeding_description: string;
    } | null;
};

const labelClass = 'mb-1.5 block';
const textareaClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#4b552a] focus:ring-2 focus:ring-[#4b552a]/30 focus:outline-none';

export default function AdminProgramEdit({
    program,
    peternakanSettings,
}: Props) {
    const form = useForm({
        title: program.title,
        slug: program.slug,
        page_title: program.page_title ?? '',
        short_description: program.short_description ?? '',
        hero_description: program.hero_description ?? '',
        is_active: program.is_active,
        hero_image: null as File | null,
        remove_hero_image: false,
        peternakan_fattening_description:
            peternakanSettings?.peternakan_fattening_description ?? '',
        peternakan_breeding_description:
            peternakanSettings?.peternakan_breeding_description ?? '',
    });

    const submit = async (event: FormEvent) => {
        event.preventDefault();

        if (!(await confirmSave())) {
            return;
        }

        form.put(`/admin/programs/${program.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onError: alertValidationErrors,
        });
    };

    return (
        <>
            <Head title={`Edit Program - ${program.title}`} />

            <form onSubmit={submit} className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href="/admin/programs"
                            className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#4b552a]"
                        >
                            <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
                            program
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Edit Program: {program.title}
                        </h1>
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Simpan Program
                    </Button>
                </div>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 border-b border-gray-100 pb-3">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Informasi Program
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Judul, deskripsi, gambar hero, dan status tampilan
                            program.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <Label className={labelClass}>Judul Program</Label>
                            <Input
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                                className="bg-white"
                            />
                            {form.errors.title && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.title}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className={labelClass}>Slug URL</Label>
                            <Input
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                                className="bg-white"
                            />
                            {form.errors.slug && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.slug}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className={labelClass}>Judul Halaman</Label>
                            <Input
                                value={form.data.page_title}
                                onChange={(event) =>
                                    form.setData(
                                        'page_title',
                                        event.target.value,
                                    )
                                }
                                className="bg-white"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Label className={labelClass}>
                                Deskripsi Singkat
                            </Label>
                            <textarea
                                value={form.data.short_description}
                                onChange={(event) =>
                                    form.setData(
                                        'short_description',
                                        event.target.value,
                                    )
                                }
                                rows={2}
                                className={textareaClass}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Label className={labelClass}>
                                Deskripsi Halaman (pisahkan paragraf dengan
                                baris kosong)
                            </Label>
                            <textarea
                                value={form.data.hero_description}
                                onChange={(event) =>
                                    form.setData(
                                        'hero_description',
                                        event.target.value,
                                    )
                                }
                                rows={8}
                                className={textareaClass}
                            />
                        </div>

                        <ImageUploadField
                            id="hero_image"
                            label="Gambar Hero"
                            value={form.data.hero_image}
                            onChange={(file) => {
                                form.setData('hero_image', file);

                                if (file) {
                                    form.setData('remove_hero_image', false);
                                }
                            }}
                            currentUrl={program.hero_image_url}
                            error={form.errors.hero_image}
                            help="Gambar latar di bagian atas halaman program. Klik Hapus untuk menghapus gambar, atau pilih file baru untuk menggantinya."
                            full
                            removing={form.data.remove_hero_image}
                            onRemove={(value) =>
                                form.setData('remove_hero_image', value)
                            }
                        />

                        <div className="flex items-center gap-2 pt-6">
                            <input
                                id="is_active"
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(event) =>
                                    form.setData(
                                        'is_active',
                                        event.target.checked,
                                    )
                                }
                                className="h-4 w-4 rounded border-gray-300 text-[#4b552a] focus:ring-[#4b552a]"
                            />
                            <Label
                                htmlFor="is_active"
                                className="cursor-pointer"
                            >
                                Tampilkan program di landing page
                            </Label>
                        </div>
                    </div>
                </section>

                {peternakanSettings && (
                    <section className="rounded-xl border border-[#dbe5c4] bg-white p-5 shadow-sm">
                        <h2 className="mb-1 border-b border-gray-100 pb-3 text-lg font-semibold text-gray-900">
                            Konten Halaman Peternakan
                        </h2>
                        <p className="mt-2 mb-4 text-sm text-gray-500">
                            Teks khusus yang tampil di halaman Program
                            Peternakan (bagian penggemukan dan pembibitan).
                        </p>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <Label
                                    htmlFor="peternakan_fattening_description"
                                    className={labelClass}
                                >
                                    Deskripsi Penggemukan
                                </Label>
                                <textarea
                                    id="peternakan_fattening_description"
                                    value={
                                        form.data
                                            .peternakan_fattening_description
                                    }
                                    onChange={(event) =>
                                        form.setData(
                                            'peternakan_fattening_description',
                                            event.target.value,
                                        )
                                    }
                                    rows={5}
                                    className={textareaClass}
                                />
                                {form.errors
                                    .peternakan_fattening_description && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {
                                            form.errors
                                                .peternakan_fattening_description
                                        }
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label
                                    htmlFor="peternakan_breeding_description"
                                    className={labelClass}
                                >
                                    Deskripsi Pembibitan
                                </Label>
                                <textarea
                                    id="peternakan_breeding_description"
                                    value={
                                        form.data
                                            .peternakan_breeding_description
                                    }
                                    onChange={(event) =>
                                        form.setData(
                                            'peternakan_breeding_description',
                                            event.target.value,
                                        )
                                    }
                                    rows={5}
                                    className={textareaClass}
                                />
                                {form.errors
                                    .peternakan_breeding_description && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {
                                            form.errors
                                                .peternakan_breeding_description
                                        }
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>
                )}

                <StickySaveBar
                    isDirty={form.isDirty}
                    processing={form.processing}
                    submitLabel="Simpan Program"
                    cancelHref="/admin/programs"
                />
            </form>
        </>
    );
}
