import { Link } from '@inertiajs/react';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
    isDirty: boolean;
    processing: boolean;
    submitLabel: string;
    cancelHref?: string;
};

export function StickySaveBar({
    isDirty,
    processing,
    submitLabel,
    cancelHref,
}: Props) {
    return (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
            <p className="flex items-center gap-2 text-sm text-gray-600">
                <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                        isDirty ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                />
                {isDirty
                    ? 'Ada perubahan yang belum disimpan.'
                    : 'Semua perubahan sudah tersimpan.'}
            </p>

            <div className="flex items-center gap-2">
                {cancelHref && (
                    <Button
                        asChild
                        type="button"
                        variant="outline"
                        className="bg-white"
                    >
                        <Link href={cancelHref}>Batal</Link>
                    </Button>
                )}
                <Button
                    type="submit"
                    disabled={processing}
                    className="bg-[#4b552a] text-white hover:bg-[#3a4220]"
                >
                    {processing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Check className="h-4 w-4" />
                    )}
                    {processing ? 'Menyimpan...' : submitLabel}
                </Button>
            </div>
        </div>
    );
}
