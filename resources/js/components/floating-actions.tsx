import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { ArrowUp, MessageCircle } from 'lucide-react';

const SHOW_AFTER = 300;

export default function FloatingActions() {
    const [visible, setVisible] = useState(false);
    const site = usePage().props.site ?? {};

    const phone = site.phone ?? '081 330003450';
    const whatsappUrl = `https://wa.me/${phone
        .replace(/\D/g, '')
        .replace(/^0/, '62')}`;

    useEffect(() => {
        const updateVisibility = () => setVisible(window.scrollY > SHOW_AFTER);

        updateVisibility();
        window.addEventListener('scroll', updateVisibility, { passive: true });

        return () => window.removeEventListener('scroll', updateVisibility);
    }, []);

    const scrollToTop = () => {
        const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
    };

    return (
        <div className="fixed right-5 bottom-6 z-40 flex flex-col items-center gap-3 md:right-8 md:bottom-8">
            <button
                type="button"
                onClick={scrollToTop}
                aria-label="Kembali ke atas"
                title="Kembali ke atas"
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#4b552a] text-[#f7ffda] shadow-lg transition-all duration-300 hover:bg-[#3b4422] hover:shadow-xl focus-visible:ring-2 focus-visible:ring-[#4b552a] focus-visible:ring-offset-2 focus-visible:outline-none md:h-12 md:w-12 ${
                    visible
                        ? 'translate-y-0 opacity-100'
                        : 'pointer-events-none translate-y-3 opacity-0'
                }`}
            >
                <ArrowUp size={20} strokeWidth={2.5} aria-hidden="true" />
            </button>

            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat via WhatsApp"
                title="Chat via WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:bg-[#1ebe5d] hover:shadow-xl focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 focus-visible:outline-none md:h-12 md:w-12"
            >
                <MessageCircle size={20} strokeWidth={2.5} aria-hidden="true" />
            </a>
        </div>
    );
}
