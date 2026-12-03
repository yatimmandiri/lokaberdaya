import {
    type ChangeEvent,
    type FormEvent,
    type ReactNode,
    useEffect,
    useRef,
    useState,
} from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronRight,
    Download,
    ExternalLink,
    FileSpreadsheet,
    ImagePlus,
    Info,
    Loader2,
    Plus,
    Trash2,
    Upload,
    Users,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { slugify } from '@/lib/utils';
import { alertValidationErrors, confirmSave } from '@/lib/sweet-alert';
import type { BeneficiaryStatus, Gender, UmkmRegion } from '@/types/content';

type Props = {
    region: UmkmRegion | null;
};

type BeneficiaryInput = {
    key: string;
    name: string;
    program: string;
    nik: string;
    birth_place: string;
    birth_date: string;
    gender: '' | Gender;
    address: string;
    regency: string;
    province: string;
    postal_code: string;
    recipient_year: string;
    exit_year: string;
    status: '' | BeneficiaryStatus;
};

type ImportedBeneficiary = Partial<
    Record<keyof BeneficiaryInput, string | null>
>;

type ImportResponse = {
    message?: string;
    beneficiaries?: ImportedBeneficiary[];
    errors?: string[];
};

const statuses: { value: BeneficiaryStatus; label: string }[] = [
    { value: 'yatim', label: 'Yatim' },
    { value: 'dhuafa', label: 'Dhuafa' },
];

const genders: { value: Gender; label: string }[] = [
    { value: 'laki-laki', label: 'Laki-laki' },
    { value: 'perempuan', label: 'Perempuan' },
];

const statusTone: Record<BeneficiaryStatus, string> = {
    yatim: 'bg-amber-50 text-amber-700',
    dhuafa: 'bg-emerald-50 text-emerald-700',
};

const labelClass = 'mb-1.5 block';
const fieldClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#4b552a] focus:ring-2 focus:ring-[#4b552a]/30 focus:outline-none';

const createKey = () =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `beneficiary-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const statusLabel = (value: BeneficiaryStatus | '') =>
    statuses.find((status) => status.value === value)?.label;

const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,.avif';
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

function validImages(files: File[]): File[] {
    return files.filter((file) => {
        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
        const supported =
            IMAGE_TYPES.includes(file.type) ||
            IMAGE_EXTENSIONS.includes(extension);

        if (!supported) {
            toast.error(
                `Format ${file.name} tidak didukung. Gunakan JPG, PNG, WEBP, atau AVIF.`,
            );

            return false;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            toast.error(`Ukuran ${file.name} melebihi 8 MB.`);

            return false;
        }

        return true;
    });
}

const emptyBeneficiary = (): BeneficiaryInput => ({
    key: createKey(),
    name: '',
    program: '',
    nik: '',
    birth_place: '',
    birth_date: '',
    gender: '',
    address: '',
    regency: '',
    province: '',
    postal_code: '',
    recipient_year: '',
    exit_year: '',
    status: '',
});

const toBeneficiaryInput = (item: ImportedBeneficiary): BeneficiaryInput => {
    const text = (key: keyof BeneficiaryInput): string =>
        typeof item[key] === 'string' ? String(item[key]) : '';

    return {
        key: createKey(),
        name: text('name'),
        program: text('program'),
        nik: text('nik'),
        birth_place: text('birth_place'),
        birth_date: text('birth_date'),
        gender: (text('gender') || '') as BeneficiaryInput['gender'],
        address: text('address'),
        regency: text('regency'),
        province: text('province'),
        postal_code: text('postal_code'),
        recipient_year: text('recipient_year'),
        exit_year: text('exit_year'),
        status: (text('status') || '') as BeneficiaryInput['status'],
    };
};

function Field({
    label,
    children,
    className = '',
    error,
}: {
    label: string;
    children: ReactNode;
    className?: string;
    error?: string;
}) {
    return (
        <div className={className}>
            <Label className={labelClass}>{label}</Label>
            {children}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
    );
}

type InputFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    className?: string;
    type?: string;
    inputMode?: 'numeric' | 'text';
    maxLength?: number;
};

function InputField({
    label,
    value,
    onChange,
    error,
    className = 'md:col-span-4',
    ...inputProps
}: InputFieldProps) {
    return (
        <Field label={label} className={className} error={error}>
            <Input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="bg-white"
                {...inputProps}
            />
        </Field>
    );
}

type SelectFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    placeholder: string;
    error?: string;
    className?: string;
};

function SelectField({
    label,
    value,
    onChange,
    options,
    placeholder,
    error,
    className = 'md:col-span-4',
}: SelectFieldProps) {
    return (
        <Field label={label} className={className} error={error}>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={fieldClass}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}

type BeneficiaryCardProps = {
    beneficiary: BeneficiaryInput;
    index: number;
    expanded: boolean;
    confirmingRemove: boolean;
    errors: Record<string, string>;
    onToggleExpanded: () => void;
    onUpdate: <K extends keyof BeneficiaryInput>(
        field: K,
        value: BeneficiaryInput[K],
    ) => void;
    onAskRemove: () => void;
    onCancelRemove: () => void;
    onConfirmRemove: () => void;
};

function BeneficiaryCard({
    beneficiary,
    index,
    expanded,
    confirmingRemove,
    errors,
    onToggleExpanded,
    onUpdate,
    onAskRemove,
    onCancelRemove,
    onConfirmRemove,
}: BeneficiaryCardProps) {
    const errorFor = (field: keyof BeneficiaryInput) =>
        errors[`beneficiaries.${index}.${field}`];

    const yearSummary =
        beneficiary.recipient_year || beneficiary.exit_year
            ? `Tahun ${beneficiary.recipient_year || '?'}${
                  beneficiary.exit_year ? `-${beneficiary.exit_year}` : ''
              }`
            : '';
    const summary = [
        beneficiary.nik ? `NIK ${beneficiary.nik}` : '',
        beneficiary.program,
        yearSummary,
        beneficiary.address,
    ]
        .filter(Boolean)
        .join(' • ');

    return (
        <Collapsible open={expanded} onOpenChange={onToggleExpanded}>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50/70 px-4 py-3">
                    <CollapsibleTrigger className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <ChevronRight
                            className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
                                expanded ? 'rotate-90' : ''
                            }`}
                        />
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff5da] text-xs font-semibold text-[#4b552a]">
                            {index + 1}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-gray-900">
                                {beneficiary.name || `Penerima #${index + 1}`}
                            </span>
                            <span className="block truncate text-xs text-gray-500">
                                {summary || 'Belum ada data diisi'}
                            </span>
                        </span>
                    </CollapsibleTrigger>

                    {confirmingRemove ? (
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-red-600">
                                Hapus penerima ini?
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={onCancelRemove}
                            >
                                Batal
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={onConfirmRemove}
                            >
                                Ya, hapus
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            {beneficiary.status ? (
                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[beneficiary.status]}`}
                                >
                                    {statusLabel(beneficiary.status)}
                                </span>
                            ) : (
                                <span className="text-xs text-gray-400">
                                    Status belum diisi
                                </span>
                            )}
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Hapus penerima ${index + 1}`}
                                onClick={onAskRemove}
                            >
                                <Trash2 className="h-4 w-4 text-gray-500" />
                            </Button>
                        </div>
                    )}
                </div>

                <CollapsibleContent>
                    <div className="space-y-5 border-t border-gray-100 p-4">
                        <div>
                            <p className="mb-3 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                Identitas &amp; Program
                            </p>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                                <InputField
                                    label="Nama Sesuai KTP"
                                    className="md:col-span-6"
                                    value={beneficiary.name}
                                    onChange={(value) =>
                                        onUpdate('name', value)
                                    }
                                    error={errorFor('name')}
                                />
                                <InputField
                                    label="Bidang Program"
                                    className="md:col-span-6"
                                    value={beneficiary.program}
                                    onChange={(value) =>
                                        onUpdate('program', value)
                                    }
                                    error={errorFor('program')}
                                />
                                <InputField
                                    label="NIK (16 digit)"
                                    className="md:col-span-4"
                                    value={beneficiary.nik}
                                    onChange={(value) => onUpdate('nik', value)}
                                    error={errorFor('nik')}
                                    inputMode="numeric"
                                    maxLength={16}
                                />
                                <SelectField
                                    label="Status"
                                    className="md:col-span-4"
                                    value={beneficiary.status}
                                    onChange={(value) =>
                                        onUpdate(
                                            'status',
                                            value as BeneficiaryInput['status'],
                                        )
                                    }
                                    options={statuses}
                                    placeholder="Pilih status"
                                    error={errorFor('status')}
                                />
                                <InputField
                                    label="Tahun Penerima"
                                    className="md:col-span-4"
                                    value={beneficiary.recipient_year}
                                    onChange={(value) =>
                                        onUpdate('recipient_year', value)
                                    }
                                    error={errorFor('recipient_year')}
                                    inputMode="numeric"
                                    maxLength={4}
                                />
                                <InputField
                                    label="Tahun Exit"
                                    className="md:col-span-4"
                                    value={beneficiary.exit_year}
                                    onChange={(value) =>
                                        onUpdate('exit_year', value)
                                    }
                                    error={errorFor('exit_year')}
                                    inputMode="numeric"
                                    maxLength={4}
                                />
                            </div>
                        </div>

                        <div>
                            <p className="mb-3 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                Kelahiran
                            </p>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                                <InputField
                                    label="Tempat Lahir"
                                    className="md:col-span-4"
                                    value={beneficiary.birth_place}
                                    onChange={(value) =>
                                        onUpdate('birth_place', value)
                                    }
                                    error={errorFor('birth_place')}
                                />
                                <InputField
                                    label="Tanggal Lahir"
                                    className="md:col-span-4"
                                    type="date"
                                    value={beneficiary.birth_date}
                                    onChange={(value) =>
                                        onUpdate('birth_date', value)
                                    }
                                    error={errorFor('birth_date')}
                                />
                                <SelectField
                                    label="Jenis Kelamin"
                                    className="md:col-span-4"
                                    value={beneficiary.gender}
                                    onChange={(value) =>
                                        onUpdate(
                                            'gender',
                                            value as BeneficiaryInput['gender'],
                                        )
                                    }
                                    options={genders}
                                    placeholder="Pilih jenis kelamin"
                                    error={errorFor('gender')}
                                />
                            </div>
                        </div>

                        <div>
                            <p className="mb-3 text-xs font-semibold tracking-wide text-[#4b552a] uppercase">
                                Alamat
                            </p>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                                <InputField
                                    label="Alamat Lengkap"
                                    className="md:col-span-12"
                                    value={beneficiary.address}
                                    onChange={(value) =>
                                        onUpdate('address', value)
                                    }
                                    error={errorFor('address')}
                                />
                                <InputField
                                    label="Kota/Kabupaten"
                                    className="md:col-span-4"
                                    value={beneficiary.regency}
                                    onChange={(value) =>
                                        onUpdate('regency', value)
                                    }
                                    error={errorFor('regency')}
                                />
                                <InputField
                                    label="Provinsi"
                                    className="md:col-span-4"
                                    value={beneficiary.province}
                                    onChange={(value) =>
                                        onUpdate('province', value)
                                    }
                                    error={errorFor('province')}
                                />
                                <InputField
                                    label="Kode Pos (Opsional)"
                                    className="md:col-span-4"
                                    value={beneficiary.postal_code}
                                    onChange={(value) =>
                                        onUpdate('postal_code', value)
                                    }
                                    error={errorFor('postal_code')}
                                    inputMode="numeric"
                                    maxLength={10}
                                />
                            </div>
                        </div>
                    </div>
                </CollapsibleContent>
            </div>
        </Collapsible>
    );
}

export default function AdminUmkmEdit({ region }: Props) {
    const isEditing = region !== null;
    const [initialBeneficiaries] = useState<BeneficiaryInput[]>(() =>
        (region?.beneficiaries ?? []).map<BeneficiaryInput>((beneficiary) => ({
            key: String(beneficiary.id),
            name: beneficiary.name,
            program: beneficiary.program,
            nik: beneficiary.nik ?? '',
            birth_place: beneficiary.birth_place ?? '',
            birth_date: beneficiary.birth_date ?? '',
            gender: beneficiary.gender ?? '',
            address: beneficiary.address ?? '',
            regency: beneficiary.regency ?? '',
            province: beneficiary.province ?? '',
            postal_code: beneficiary.postal_code ?? '',
            recipient_year:
                beneficiary.recipient_year === null
                    ? ''
                    : String(beneficiary.recipient_year),
            exit_year:
                beneficiary.exit_year === null
                    ? ''
                    : String(beneficiary.exit_year),
            status: beneficiary.status ?? '',
        })),
    );

    const [newImages, setNewImages] = useState<File[]>([]);
    const [previewUrls, setPreviewUrls] = useState<string[]>([]);
    const [removedImages, setRemovedImages] = useState<number[]>([]);
    const [importing, setImporting] = useState(false);
    const [importFileName, setImportFileName] = useState('');
    const [importErrors, setImportErrors] = useState<string[]>([]);
    const [expandedKeys, setExpandedKeys] = useState<string[]>(() =>
        initialBeneficiaries.length > 0 ? [initialBeneficiaries[0].key] : [],
    );
    const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const previewUrlsRef = useRef<string[]>([]);

    useEffect(() => {
        previewUrlsRef.current = previewUrls;
    }, [previewUrls]);

    useEffect(
        () => () => {
            previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        },
        [],
    );

    const form = useForm({
        city: region?.city ?? '',
        description: region?.description ?? '',
        long_description: region?.long_description ?? '',
        gallery_title: region?.gallery_title ?? '',
        gallery_description: region?.gallery_description ?? '',
        beneficiaries: initialBeneficiaries,
    });

    const uploadErrors = form.errors as Record<string, string>;

    const toggleRemoveImage = (imageId: number) => {
        setRemovedImages((current) =>
            current.includes(imageId)
                ? current.filter((id) => id !== imageId)
                : [...current, imageId],
        );
    };

    const handleImagesChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = validImages(Array.from(event.target.files ?? []));
        event.target.value = '';

        if (files.length === 0) {
            return;
        }

        setNewImages((current) => [...current, ...files]);
        setPreviewUrls((current) => [
            ...current,
            ...files.map((file) => URL.createObjectURL(file)),
        ]);
    };

    const removeNewImage = (index: number) => {
        const url = previewUrls[index];

        if (url) {
            URL.revokeObjectURL(url);
        }

        setNewImages((current) => current.filter((_, i) => i !== index));
        setPreviewUrls((current) => current.filter((_, i) => i !== index));
    };

    const toggleExpanded = (key: string) => {
        setExpandedKeys((current) =>
            current.includes(key)
                ? current.filter((item) => item !== key)
                : [...current, key],
        );
    };

    const updateBeneficiary = <K extends keyof BeneficiaryInput>(
        key: string,
        field: K,
        value: BeneficiaryInput[K],
    ) => {
        form.setData(
            'beneficiaries',
            form.data.beneficiaries.map((beneficiary) =>
                beneficiary.key === key
                    ? { ...beneficiary, [field]: value }
                    : beneficiary,
            ),
        );
    };

    const addBeneficiary = () => {
        const beneficiary = emptyBeneficiary();

        form.setData('beneficiaries', [
            ...form.data.beneficiaries,
            beneficiary,
        ]);
        setExpandedKeys((current) => [...current, beneficiary.key]);
    };

    const removeBeneficiary = (key: string) => {
        form.setData(
            'beneficiaries',
            form.data.beneficiaries.filter(
                (beneficiary) => beneficiary.key !== key,
            ),
        );
        setExpandedKeys((current) => current.filter((item) => item !== key));
        setConfirmingKey(null);
    };

    const importBeneficiaries = async (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (!file || !region) {
            return;
        }

        const isSupported =
            /\.(xlsx|xls|csv)$/i.test(file.name) ||
            file.type === 'text/csv' ||
            file.type === 'application/vnd.ms-excel' ||
            file.type ===
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

        if (!isSupported) {
            toast.error('Gunakan file Excel (.xlsx, .xls) atau CSV (.csv).');
            event.target.value = '';

            return;
        }

        if (file.size > 4 * 1024 * 1024) {
            toast.error('Ukuran file maksimal 4 MB.');
            event.target.value = '';

            return;
        }

        setImporting(true);
        setImportErrors([]);
        setImportFileName(file.name);

        try {
            const formData = new FormData();
            formData.append('beneficiaries_file', file);

            const csrfToken =
                document.querySelector<HTMLMetaElement>(
                    'meta[name="csrf-token"]',
                )?.content ?? '';

            const response = await fetch(
                `/admin/umkm/${region.id}/import-beneficiaries`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: formData,
                },
            );

            const payload = (await response.json()) as ImportResponse;

            if (!response.ok) {
                toast.error(
                    payload.message ?? 'Import gagal. Periksa file Excel Anda.',
                );

                return;
            }

            const imported = (payload.beneficiaries ?? []).map(
                toBeneficiaryInput,
            );

            if (imported.length > 0) {
                form.setData('beneficiaries', [
                    ...form.data.beneficiaries,
                    ...imported,
                ]);
                setExpandedKeys((current) => [...current, imported[0].key]);
                toast.success(
                    `${imported.length} penerima manfaat ditambahkan ke form. Klik Simpan Perubahan untuk menyimpannya.`,
                );
            }

            if (payload.errors && payload.errors.length > 0) {
                setImportErrors(payload.errors);
                toast.warning(
                    `${payload.errors.length} baris dilewati karena data tidak valid.`,
                );
            }
        } catch {
            toast.error('Import gagal. Periksa file Excel Anda.');
        } finally {
            setImporting(false);
            event.target.value = '';
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();

        if (!(await confirmSave())) {
            return;
        }

        form.transform(
            (data) =>
                ({
                    ...data,
                    beneficiaries: data.beneficiaries.map(
                        ({ key: _key, ...beneficiary }) => beneficiary,
                    ),
                    images: newImages,
                    remove_images: removedImages,
                }) as unknown as typeof data,
        );

        const clearImageState = () => {
            previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
            setNewImages([]);
            setPreviewUrls([]);
            setRemovedImages([]);
        };

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: clearImageState,
            onError: alertValidationErrors,
        };

        if (isEditing) {
            form.put(`/admin/umkm/${region.id}`, options);

            return;
        }

        form.post('/admin/umkm', options);
    };

    return (
        <>
            <Head
                title={
                    isEditing
                        ? `Edit Wilayah - ${region.city}`
                        : 'Tambah Wilayah UMKM'
                }
            />

            <form onSubmit={submit} className="space-y-6 p-4 md:p-6">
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
                            {isEditing
                                ? `Edit Wilayah: ${region.city}`
                                : 'Tambah Wilayah UMKM'}
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {isEditing
                                ? 'Perbarui informasi wilayah, galeri, dan daftar penerima manfaat.'
                                : 'Isi informasi wilayah, lalu tambahkan penerima manfaat.'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild variant="outline" className="bg-white">
                            <Link href="/admin/umkm">Batal</Link>
                        </Button>
                        {isEditing && (
                            <Button
                                asChild
                                variant="outline"
                                className="bg-white"
                            >
                                <a
                                    href={`/program/umkm/${slugify(region.city)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <ExternalLink className="mr-1 h-4 w-4" />
                                    Lihat di Situs
                                </a>
                            </Button>
                        )}
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="bg-[#4b552a] text-white hover:bg-[#3a4220]"
                        >
                            {form.processing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Check className="h-4 w-4" />
                            )}
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Wilayah'}
                        </Button>
                    </div>
                </div>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-1 text-lg font-semibold text-gray-900">
                        Informasi Wilayah
                    </h2>
                    <p className="mb-4 text-sm text-gray-500">
                        Nama kota dipakai sebagai identitas dan alamat halaman
                        publik wilayah UMKM.
                    </p>

                    <div>
                        <Label className={labelClass}>Kota / Wilayah *</Label>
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
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-1 text-lg font-semibold text-gray-900">
                        Konten Halaman Publik
                    </h2>
                    <p className="mb-4 text-sm text-gray-500">
                        Teks di bawah tampil langsung di halaman wilayah UMKM.
                        Kosongkan kolom untuk memakai teks bawaan.
                    </p>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <Label className={labelClass}>
                                Deskripsi Singkat (Hero)
                            </Label>
                            <textarea
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                                rows={3}
                                className={fieldClass}
                                placeholder="Ceritakan secara singkat tentang wilayah dan sebaran UMKM..."
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Tampil di bawah nama wilayah pada bagian atas
                                halaman.
                            </p>
                            {form.errors.description && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.description}
                                </p>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <Label className={labelClass}>
                                Deskripsi Lengkap Wilayah
                            </Label>
                            <textarea
                                value={form.data.long_description}
                                onChange={(event) =>
                                    form.setData(
                                        'long_description',
                                        event.target.value,
                                    )
                                }
                                rows={8}
                                className={fieldClass}
                                placeholder="Jelaskan program, pendampingan, dan dampaknya bagi pelaku UMKM di wilayah ini..."
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Tampil pada bagian &quot;Deskripsi
                                Wilayah&quot;. Gunakan baris kosong untuk
                                memisahkan paragraf.
                            </p>
                            {form.errors.long_description && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.long_description}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className={labelClass}>Judul Galeri</Label>
                            <Input
                                value={form.data.gallery_title}
                                onChange={(event) =>
                                    form.setData(
                                        'gallery_title',
                                        event.target.value,
                                    )
                                }
                                className="bg-white"
                                placeholder={`Penerima Manfaat di ${region?.city ?? 'wilayah ini'}`}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Kosongkan untuk memakai &quot;Penerima Manfaat
                                di [kota]&quot;.
                            </p>
                            {form.errors.gallery_title && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.gallery_title}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className={labelClass}>
                                Deskripsi Galeri
                            </Label>
                            <textarea
                                value={form.data.gallery_description}
                                onChange={(event) =>
                                    form.setData(
                                        'gallery_description',
                                        event.target.value,
                                    )
                                }
                                rows={3}
                                className={fieldClass}
                                placeholder="Dokumentasi keseharian dan produk unggulan dari para pelaku UMKM binaan."
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Tampil di bawah judul galeri foto.
                            </p>
                            {form.errors.gallery_description && (
                                <p className="mt-1 text-sm text-red-500">
                                    {form.errors.gallery_description}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-1 text-lg font-semibold text-gray-900">
                        Galeri Gambar
                    </h2>
                    <p className="mb-4 text-sm text-gray-500">
                        Gambar yang dipilih akan tampil sebagai galeri wilayah.
                    </p>

                    {isEditing && region.images.length > 0 && (
                        <div className="mb-5">
                            <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                Gambar saat ini ({region.images.length})
                            </p>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                {region.images.map((image) => {
                                    const willRemove = removedImages.includes(
                                        image.id,
                                    );

                                    return (
                                        <div
                                            key={image.id}
                                            className={`relative overflow-hidden rounded-lg border ${
                                                willRemove
                                                    ? 'border-red-400 opacity-50'
                                                    : 'border-gray-200'
                                            }`}
                                        >
                                            {image.image_url && (
                                                <img
                                                    src={image.image_url}
                                                    alt={`Gambar ${region.city}`}
                                                    className="h-28 w-full object-cover"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleRemoveImage(image.id)
                                                }
                                                className="absolute top-1 right-1 rounded bg-black/60 px-2 py-1 text-xs font-medium text-white hover:bg-red-600"
                                            >
                                                {willRemove
                                                    ? 'Batal hapus'
                                                    : 'Hapus'}
                                            </button>
                                            {willRemove && (
                                                <span className="absolute bottom-1 left-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                                    Akan dihapus
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {newImages.length > 0 && (
                        <div className="mb-5">
                            <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                Gambar baru ({newImages.length})
                            </p>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                {previewUrls.map((url, index) => (
                                    <div
                                        key={`${newImages[index]?.name}-${index}`}
                                        className="relative overflow-hidden rounded-lg border border-[#dbe5c4]"
                                    >
                                        <img
                                            src={url}
                                            alt={`Pratinjau gambar baru ${index + 1}`}
                                            className="h-28 w-full object-cover"
                                        />
                                        <span className="absolute bottom-1 left-1 rounded bg-[#4b552a] px-1.5 py-0.5 text-[10px] font-medium text-white">
                                            Baru
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeNewImage(index)
                                            }
                                            aria-label={`Batalkan gambar baru ${index + 1}`}
                                            title="Batalkan gambar ini"
                                            className="absolute top-1 right-1 rounded bg-black/60 p-1 text-white transition hover:bg-red-600"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center transition hover:border-[#4b552a] hover:bg-[#f7f9f0]">
                        <ImagePlus className="h-6 w-6 text-[#4b552a]" />
                        <span className="text-sm font-medium text-gray-700">
                            Pilih gambar baru
                        </span>
                        <span className="text-xs text-gray-500">
                            JPG, PNG, WEBP, atau AVIF · maks. 8 MB per gambar
                        </span>
                        <Input
                            type="file"
                            accept={IMAGE_ACCEPT}
                            multiple
                            onChange={handleImagesChange}
                            className="hidden"
                        />
                    </label>

                    {(uploadErrors.images || uploadErrors.remove_images) && (
                        <p className="mt-2 text-sm text-red-500">
                            {uploadErrors.images ?? uploadErrors.remove_images}
                        </p>
                    )}
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                                Penerima Manfaat
                                <span className="rounded-full bg-[#eff5da] px-2.5 py-0.5 text-xs font-semibold text-[#4b552a]">
                                    {form.data.beneficiaries.length}
                                </span>
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Klik nama penerima untuk membuka atau menutup
                                detail datanya.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {isEditing ? (
                                <>
                                    <Button asChild variant="outline" size="sm">
                                        <a
                                            href="/admin/umkm/import-beneficiaries/template"
                                            download
                                        >
                                            <Download className="h-4 w-4" />
                                            Template
                                        </a>
                                    </Button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={importBeneficiaries}
                                        className="hidden"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        disabled={importing || form.processing}
                                    >
                                        {importing ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4" />
                                        )}
                                        {importing
                                            ? 'Membaca...'
                                            : 'Import Excel'}
                                    </Button>
                                </>
                            ) : null}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addBeneficiary}
                            >
                                <Plus className="h-4 w-4" /> Tambah Penerima
                            </Button>
                        </div>
                    </div>

                    {importFileName && (
                        <p className="mb-3 flex items-center gap-2 text-xs text-gray-500">
                            <FileSpreadsheet className="h-4 w-4 text-[#4b552a]" />
                            <span className="font-medium text-gray-700">
                                {importFileName}
                            </span>
                            {importing ? 'sedang dibaca...' : 'selesai dibaca'}
                        </p>
                    )}

                    <div className="mb-4 flex gap-3 rounded-lg bg-[#f7f9f0] p-3 text-xs leading-relaxed text-gray-600">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4b552a]" />
                        {isEditing ? (
                            <p>
                                Data dari Excel ditambahkan ke form ini dan baru
                                tersimpan setelah menekan{' '}
                                <strong>Simpan Perubahan</strong>. Gunakan{' '}
                                <strong>Template</strong> sebagai acuan kolom,
                                hapus baris contoh sebelum mengimpor, simpan
                                kolom NIK sebagai teks, isi Status dengan Yatim
                                atau Dhuafa, Tahun Penerima dan Tahun Exit dengan
                                4 digit angka, dan tulis RT/RW/Kelurahan/Kecamatan
                                di dalam Alamat (bukan kolom tersendiri).
                            </p>
                        ) : (
                            <p>
                                Import Excel tersedia setelah wilayah disimpan.
                                Untuk sekarang, tambahkan penerima secara manual
                                atau simpan wilayah terlebih dahulu.
                            </p>
                        )}
                    </div>

                    {importErrors.length > 0 && (
                        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs whitespace-pre-line text-amber-800">
                            {importErrors.join('\n')}
                        </div>
                    )}

                    {form.data.beneficiaries.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
                                <Users className="h-6 w-6" />
                            </span>
                            <div>
                                <p className="text-sm font-medium text-gray-700">
                                    Belum ada penerima manfaat
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Klik Tambah Penerima untuk mengisi satu per
                                    satu
                                    {isEditing
                                        ? ' atau gunakan Import Excel.'
                                        : '.'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {form.data.beneficiaries.map(
                                (beneficiary, index) => (
                                    <BeneficiaryCard
                                        key={beneficiary.key}
                                        beneficiary={beneficiary}
                                        index={index}
                                        expanded={expandedKeys.includes(
                                            beneficiary.key,
                                        )}
                                        confirmingRemove={
                                            confirmingKey === beneficiary.key
                                        }
                                        errors={form.errors}
                                        onToggleExpanded={() =>
                                            toggleExpanded(beneficiary.key)
                                        }
                                        onUpdate={(field, value) =>
                                            updateBeneficiary(
                                                beneficiary.key,
                                                field,
                                                value,
                                            )
                                        }
                                        onAskRemove={() =>
                                            setConfirmingKey(beneficiary.key)
                                        }
                                        onCancelRemove={() =>
                                            setConfirmingKey(null)
                                        }
                                        onConfirmRemove={() =>
                                            removeBeneficiary(beneficiary.key)
                                        }
                                    />
                                ),
                            )}
                        </div>
                    )}
                </section>

                <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur">
                    <p className="text-xs text-gray-500">
                        {form.data.beneficiaries.length} penerima manfaat dalam
                        form ini. Perubahan belum tersimpan sebelum tombol
                        simpan ditekan.
                    </p>
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="bg-[#4b552a] text-white hover:bg-[#3a4220]"
                    >
                        {form.processing ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Check className="h-4 w-4" />
                        )}
                        {isEditing ? 'Simpan Perubahan' : 'Simpan Wilayah'}
                    </Button>
                </div>
            </form>
        </>
    );
}
