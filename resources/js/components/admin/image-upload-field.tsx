import { type ChangeEvent, useEffect, useId, useState } from 'react';
import { ImagePlus, RotateCcw, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

const ACCEPT = '.jpg,.jpeg,.png,.webp,.avif';
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

type PreviewVariant = 'cover' | 'avatar' | 'logo';

type Props = {
    label: string;
    value: File | null;
    onChange: (file: File | null) => void;
    currentUrl?: string | null;
    currentLabel?: string;
    error?: string;
    help?: string;
    required?: boolean;
    variant?: PreviewVariant;
    full?: boolean;
    id?: string;
    removing?: boolean;
    onRemove?: (removing: boolean) => void;
};

function validateFile(file: File): string | null {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

    if (
        !ALLOWED_TYPES.includes(file.type) &&
        !ALLOWED_EXTENSIONS.includes(extension)
    ) {
        return 'Format gambar harus JPG, PNG, WEBP, atau AVIF.';
    }

    if (file.size > MAX_BYTES) {
        return 'Ukuran gambar maksimal 8 MB.';
    }

    return null;
}

function previewClass(variant: PreviewVariant): string {
    if (variant === 'avatar') {
        return 'h-24 w-24 rounded-full object-cover';
    }

    if (variant === 'logo') {
        return 'h-20 w-auto max-w-[160px] rounded border border-gray-200 bg-white object-contain p-1';
    }

    return 'h-28 w-full object-cover';
}

export function ImageUploadField({
    label,
    value,
    onChange,
    currentUrl,
    currentLabel = 'Gambar saat ini',
    error,
    help,
    required = false,
    variant = 'cover',
    full = false,
    id,
    removing = false,
    onRemove,
}: Props) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!value) {
            setPreviewUrl(null);

            return;
        }

        const url = URL.createObjectURL(value);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [value]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        event.target.value = '';

        if (!file) {
            return;
        }

        const message = validateFile(file);

        if (message) {
            toast.error(message);

            return;
        }

        // Memilih file baru membatalkan penanda hapus gambar lama.
        if (removing) {
            onRemove?.(false);
        }

        onChange(file);
    };

    const tileClass = variant === 'cover' ? 'w-full max-w-[220px]' : 'w-fit';

    return (
        <div className={full ? 'md:col-span-2' : undefined}>
            <div className="mb-2 flex items-center gap-1">
                <span className="text-sm font-medium text-gray-700">
                    {label}
                </span>
                {required && <span className="text-red-500">*</span>}
            </div>

            {(currentUrl || previewUrl) && (
                <div className="mb-3 flex flex-wrap gap-3">
                    {currentUrl && (
                        <div
                            className={`relative overflow-hidden rounded-lg border border-gray-200 ${tileClass}`}
                        >
                            <img
                                src={currentUrl}
                                alt={currentLabel}
                                className={`${previewClass(variant)} ${removing ? 'opacity-30' : ''}`}
                            />
                            <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                {removing ? 'Akan dihapus' : currentLabel}
                            </span>
                            {onRemove && (
                                <button
                                    type="button"
                                    onClick={() => onRemove(!removing)}
                                    title={
                                        removing
                                            ? 'Batal hapus gambar'
                                            : 'Hapus gambar'
                                    }
                                    aria-label={
                                        removing
                                            ? 'Batal hapus gambar'
                                            : 'Hapus gambar'
                                    }
                                    className={`absolute top-1 right-1 inline-flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium text-white transition ${
                                        removing
                                            ? 'bg-gray-700 hover:bg-gray-800'
                                            : 'bg-black/60 hover:bg-red-600'
                                    }`}
                                >
                                    {removing ? (
                                        <RotateCcw className="h-3 w-3" />
                                    ) : (
                                        <Trash2 className="h-3 w-3" />
                                    )}
                                    {removing ? 'Batal' : 'Hapus'}
                                </button>
                            )}
                        </div>
                    )}

                    {previewUrl && (
                        <div
                            className={`relative overflow-hidden rounded-lg border border-[#dbe5c4] ${tileClass}`}
                        >
                            <img
                                src={previewUrl}
                                alt={`Pratinjau ${label}`}
                                className={previewClass(variant)}
                            />
                            <span className="absolute bottom-1 left-1 rounded bg-[#4b552a] px-1.5 py-0.5 text-[10px] font-medium text-white">
                                Baru
                            </span>
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                aria-label="Batalkan gambar yang dipilih"
                                title="Batalkan gambar yang dipilih"
                                className="absolute top-1 right-1 rounded bg-black/60 p-1 text-white transition hover:bg-red-600"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            <label
                htmlFor={inputId}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-5 text-center transition hover:border-[#4b552a] hover:bg-[#f7f9f0]"
            >
                <ImagePlus className="h-6 w-6 text-[#4b552a]" />
                <span className="text-sm font-medium text-gray-700">
                    {removing
                        ? 'Pilih gambar pengganti'
                        : currentUrl || value
                          ? 'Ganti gambar'
                          : 'Pilih gambar'}
                </span>
                <span className="text-xs text-gray-500">
                    JPG, PNG, WEBP, atau AVIF · maks. 8 MB
                </span>
                <Input
                    id={inputId}
                    type="file"
                    accept={ACCEPT}
                    onChange={handleChange}
                    aria-invalid={Boolean(error)}
                    className="hidden"
                />
            </label>

            {help && <p className="mt-2 text-xs text-gray-500">{help}</p>}
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}
