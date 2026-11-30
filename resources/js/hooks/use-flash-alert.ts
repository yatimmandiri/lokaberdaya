import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { showFlashAlert } from '@/lib/sweet-alert';
import type { FlashToast } from '@/types/ui';

/** Tampilkan pesan flash dari server sebagai modal SweetAlert. */
export function useFlashAlert(): void {
    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast as FlashToast | undefined;

            if (!data?.message) {
                return;
            }

            showFlashAlert(data.type, data.message);
        });
    }, []);
}
