import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const THEME_COLOR = '#4b552a';
const DANGER_COLOR = '#dc2626';
const NEUTRAL_COLOR = '#6b7280';

type ConfirmOptions = {
    title: string;
    text?: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
};

/** Tampilkan dialog konfirmasi bergaya SweetAlert. */
export async function confirmAction({
    title,
    text,
    confirmText = 'Ya, lanjutkan',
    cancelText = 'Batal',
    danger = false,
}: ConfirmOptions): Promise<boolean> {
    const result = await Swal.fire({
        title,
        text,
        icon: danger ? 'warning' : 'question',
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        confirmButtonColor: danger ? DANGER_COLOR : THEME_COLOR,
        cancelButtonColor: NEUTRAL_COLOR,
        reverseButtons: true,
        focusCancel: danger,
    });

    return result.isConfirmed;
}

/** Konfirmasi sebelum menghapus data. */
export function confirmDelete(name: string, detail?: string): Promise<boolean> {
    return confirmAction({
        title: `Hapus "${name}"?`,
        text:
            detail ??
            'Data yang dihapus tidak dapat dikembalikan. Pastikan Anda ingin melanjutkan.',
        confirmText: 'Ya, hapus',
        danger: true,
    });
}

/** Konfirmasi sebelum menyimpan perubahan. */
export function confirmSave(
    message = 'Perubahan yang Anda buat akan disimpan.',
): Promise<boolean> {
    return confirmAction({
        title: 'Simpan perubahan?',
        text: message,
        confirmText: 'Ya, simpan',
    });
}

/** Notifikasi sukses setelah aksi berhasil. */
export function alertSuccess(message: string): void {
    void Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: message,
        confirmButtonColor: THEME_COLOR,
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
    });
}

/** Notifikasi gagal setelah aksi tidak berhasil. */
export function alertError(message: string): void {
    void Swal.fire({
        icon: 'error',
        title: 'Gagal!',
        text: message,
        confirmButtonText: 'Mengerti',
        confirmButtonColor: DANGER_COLOR,
    });
}

/** Notifikasi informasi (misalnya validasi yang perlu diperhatikan). */
export function alertInfo(message: string): void {
    void Swal.fire({
        icon: 'info',
        title: 'Informasi',
        text: message,
        confirmButtonText: 'Mengerti',
        confirmButtonColor: THEME_COLOR,
    });
}

/** Tampilkan pesan validasi pertama dari form sebagai alert. */
export function alertValidationErrors(errors: Record<string, any>): void {
    const first = Object.values(errors)[0];
    const message = Array.isArray(first)
        ? first[0]
        : typeof first === 'string'
          ? first
          : 'Periksa kembali data yang Anda masukkan.';

    alertError(message);
}

/** Menampilkan pesan flash dari server dengan SweetAlert. */
export function showFlashAlert(type: string, message: string): void {
    if (type === 'success') {
        alertSuccess(message);

        return;
    }

    if (type === 'warning' || type === 'info') {
        alertInfo(message);

        return;
    }

    alertError(message);
}
