import { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import type { Program, ProgramActivity } from '@/types/content';
import { slugify } from '@/lib/utils';
import {
    Users,
    Building2,
    Wheat,
    TreePine,
    Milk,
    Wallet,
    MapPin,
    TrendingUp,
    ArrowUpRight,
    ArrowRight,
} from 'lucide-react';

// --- HOOK: reveal on scroll ---
function useReveal(options = {}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.1, ...options },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, visible] as const;
}

// --- HOOK: scroll position untuk parallax hero ---
function useScrollY() {
    const [y, setY] = useState(0);
    useEffect(() => {
        const on = () => setY(window.scrollY);
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);
    return y;
}

const statIcons = {
    users: Users,
    building: Building2,
    wheat: Wheat,
    'tree-pine': TreePine,
    milk: Milk,
    wallet: Wallet,
    'map-pin': MapPin,
    'trending-up': TrendingUp,
} as const;

// --- KOMPONEN: teks judul masuk per kata ---
function SplitWords({
    text,
    delay = 0,
    className = '',
}: {
    text: string;
    delay?: number;
    className?: string;
}) {
    return (
        <span className={className} aria-label={text}>
            {text.split(' ').map((w, i) => (
                <span
                    key={i}
                    className="inline-block overflow-hidden align-bottom"
                >
                    <span
                        className="inline-block will-change-transform"
                        style={{
                            animation: `wordUp .9s cubic-bezier(.22,.61,.36,1) ${delay + i * 0.05}s both`,
                        }}
                    >
                        {w}&nbsp;
                    </span>
                </span>
            ))}
        </span>
    );
}

type Props = {
    program: Program;
};

export default function Peternakan({ program }: Props) {
    const site = usePage().props.site ?? {};

    // --- ANIMATION STATE & REFS ---
    const [statsRef, statsVisible] = useReveal();
    const [fatteningHeaderRef, fatteningHeaderVisible] = useReveal();
    const [fatteningGridRef, fatteningGridVisible] = useReveal();
    const [breedingHeaderRef, breedingHeaderVisible] = useReveal();
    const [breedingGridRef, breedingGridVisible] = useReveal();

    const scrollY = useScrollY();
    const heroParallax = Math.min(scrollY * 0.2, 120);
    const stats = program.stats ?? [];

    const activities = program.activities ?? [];

    const fatteningData = activities.filter(
        (activity) => (activity.category ?? '').toLowerCase() === 'fattening',
    );

    const breedingData = activities.filter(
        (activity) => (activity.category ?? '').toLowerCase() === 'breeding',
    );

    const cardDescription = (activity: ProgramActivity) =>
        activity.short_description?.trim() ||
        (activity.long_description ?? '').split(/\n{2,}/)[0].trim();

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#f7ffda] font-sans text-gray-800">
            <Head
                title={`${program.page_title ?? program.title} - Loka Berdaya Amerta`}
            />

            {/* GLOBAL KEYFRAMES UNTUK ANIMASI */}
            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes wordUp {
                    from { transform: translateY(110%); }
                    to { transform: translateY(0); }
                }
                @keyframes drawLine {
                    from { transform: scaleX(0); }
                    to { transform: scaleX(1); }
                }
                .animate-fade-up { animation: fadeUp 0.8s cubic-bezier(.22,.61,.36,1) both; }
                .delay-100 { animation-delay: .1s; }
                .delay-200 { animation-delay: .2s; }
                .delay-300 { animation-delay: .3s; }
                .delay-400 { animation-delay: .4s; }
                .delay-500 { animation-delay: .5s; }
            `}</style>

            {/* 1. NAVBAR */}
            <Navbar transparent />

            {/* ============ HERO ============ */}
            <section className="relative flex min-h-[75vh] w-full items-center overflow-hidden pt-32 pb-36 md:pt-40 md:pb-44">
                {/* Background Image & Overlay */}
                <div className="absolute inset-0">
                    <img
                        src={
                            program.hero_image_url ?? '/images/peternakan.webp'
                        }
                        alt={program.title}
                        className="absolute top-[-10%] h-[120%] w-full object-cover"
                        style={{ transform: `translateY(${heroParallax}px)` }}
                    />
                    <div className="absolute inset-0 bg-black/50" />
                </div>

                {/* Content */}
                <div className="container relative z-10 mx-auto px-6 md:px-12">
                    <div className="max-w-3xl">
                        <div className="mb-4 flex items-center gap-3 text-[11px] font-bold tracking-[0.3em] text-white/90 uppercase">
                            <span
                                className="h-px w-8 origin-left bg-white/90"
                                style={{
                                    animation:
                                        'drawLine 1s .1s cubic-bezier(.22,.61,.36,1) both',
                                }}
                            />
                            Program
                        </div>

                        <h1 className="mb-6 text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.1] font-bold tracking-tight text-white">
                            <SplitWords
                                text={program.page_title ?? program.title}
                            />
                        </h1>

                        {program.short_description && (
                            <p
                                className="mb-8 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg"
                                style={{ animation: 'fadeUp 1s .4s both' }}
                            >
                                {program.short_description}
                            </p>
                        )}

                        <div
                            className="flex flex-wrap items-center gap-4"
                            style={{ animation: 'fadeUp 1s .6s both' }}
                        >
                            <a
                                href="#kegiatan"
                                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#4b552a] transition hover:bg-gray-100"
                            >
                                Lihat Kegiatan
                                <ArrowRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </a>
                            <Link
                                href="/kontak"
                                className="group inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-gray-200"
                            >
                                <span className="border-b border-white/50 pb-0.5 transition group-hover:border-white">
                                    Dukung program ini
                                </span>
                                <ArrowUpRight
                                    size={14}
                                    className="transition-transform group-hover:rotate-45"
                                />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============ STATS — Overlapping Card ============ */}
            {stats.length > 0 && (
                <div className="relative z-20 -mt-20 md:-mt-28">
                    <div
                        ref={statsRef}
                        className="container mx-auto px-6 md:px-12"
                    >
                        <div className="rounded-2xl border border-[#e5e8d8] bg-[#f4f6ef] p-6 shadow-[0_10px_40px_rgb(0,0,0,0.08)] md:rounded-[2rem] md:px-12 md:py-10">
                            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:flex lg:flex-wrap lg:justify-around">
                                {stats.map((stat, i) => {
                                    const Icon =
                                        statIcons[
                                            stat.icon as keyof typeof statIcons
                                        ] ?? Users;
                                    return (
                                        <div
                                            key={stat.id}
                                            className="flex items-center gap-5"
                                            style={{
                                                opacity: statsVisible ? 1 : 0,
                                                transform: statsVisible
                                                    ? 'none'
                                                    : 'translateY(16px)',
                                                transition: `opacity .6s ${i * 0.08}s ease, transform .6s ${i * 0.08}s ease`,
                                            }}
                                        >
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#4b552a] shadow-sm">
                                                <Icon
                                                    size={28}
                                                    strokeWidth={1.5}
                                                />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-bold text-gray-900 tabular-nums md:text-3xl">
                                                    {stat.value}
                                                </div>
                                                <div className="mt-0.5 text-xs font-medium text-gray-600 md:text-sm">
                                                    {stat.label}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 4. SECTION FATTENING */}
            <section
                id="kegiatan"
                className="container mx-auto mt-12 px-6 py-16 md:px-12"
            >
                <div
                    ref={fatteningHeaderRef}
                    className={`mb-10 ${fatteningHeaderVisible ? 'animate-fade-up' : 'opacity-0'}`}
                >
                    <h2 className="mb-4 text-3xl font-bold text-[#4b552a] md:text-4xl">
                        Fattening
                    </h2>
                    <p className="max-w-4xl leading-relaxed text-gray-700">
                        {site.peternakan_fattening_description ??
                            'Program Fattening Domba berfokus pada penguatan usaha penggemukan untuk meningkatkan bobot dan nilai jual ternak dalam waktu yang lebih singkat. Program ini mendukung peternak melalui penyediaan bakalan, pakan berkualitas, serta pendampingan teknis agar proses penggemukan berjalan optimal dan efisien.'}
                    </p>
                </div>

                <div
                    ref={fatteningGridRef}
                    className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
                >
                    {fatteningData.map((item, index) => (
                        <Link
                            key={item.id}
                            href={`/program/${program.slug}/${slugify(item.city)}`}
                            className={`group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-lg ${fatteningGridVisible ? 'animate-fade-up' : 'opacity-0'}`}
                            style={{
                                animationDelay: fatteningGridVisible
                                    ? `${index * 0.1}s`
                                    : '0s',
                            }}
                        >
                            <div className="relative h-56 w-full overflow-hidden">
                                <img
                                    src={
                                        item.list_image_url ??
                                        item.image_url ??
                                        '/images/peternakan.webp'
                                    }
                                    alt={`Kegiatan di ${item.city}`}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                {/* Hover arrow */}
                                <div className="absolute right-3 bottom-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-[#f7ffda] text-[#4b552a] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                    <ArrowUpRight size={16} />
                                </div>
                            </div>
                            <div className="flex grow flex-col p-6">
                                <h3 className="mb-1 text-xl font-bold text-gray-900 transition-colors group-hover:text-[#4b552a]">
                                    {item.city}
                                </h3>
                                {item.location && (
                                    <p className="mb-3 flex items-center gap-1.5 text-xs text-gray-500">
                                        <MapPin size={12} className="shrink-0 text-[#4b552a]" />
                                        <span>{item.location}</span>
                                    </p>
                                )}
                                <p className="mb-6 grow text-sm leading-relaxed text-gray-600">
                                    {cardDescription(item)}
                                </p>
                                <div className="mt-auto w-full rounded-lg bg-[#4b552a] py-2.5 text-center text-sm font-medium text-white transition group-hover:bg-[#3a4220]">
                                    Selengkapnya
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* 5. SECTION BREEDING */}
            <section className="container mx-auto px-6 pb-24 md:px-12">
                <div
                    ref={breedingHeaderRef}
                    className={`mb-10 ${breedingHeaderVisible ? 'animate-fade-up' : 'opacity-0'}`}
                >
                    <h2 className="mb-4 text-3xl font-bold text-[#4b552a] md:text-4xl">
                        Breeding
                    </h2>
                    <p className="max-w-4xl leading-relaxed text-gray-700">
                        {site.peternakan_breeding_description ??
                            'Program Breeding Domba berfokus pada pengembangan pembibitan untuk meningkatkan kualitas dan ketersediaan populasi ternak secara berkelanjutan. Program ini mendorong peternak untuk menghasilkan bakalan unggul melalui manajemen reproduksi, perawatan indukan, serta pendampingan teknis yang terstruktur.'}
                    </p>
                </div>

                {/* Grid 3 Kolom */}
                <div
                    ref={breedingGridRef}
                    className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
                >
                    {breedingData.map((item, index) => (
                        <Link
                            key={item.id}
                            href={`/program/${program.slug}/${slugify(item.city)}`}
                            className={`group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-lg ${breedingGridVisible ? 'animate-fade-up' : 'opacity-0'}`}
                            style={{
                                animationDelay: breedingGridVisible
                                    ? `${index * 0.1}s`
                                    : '0s',
                            }}
                        >
                            <div className="relative h-56 w-full overflow-hidden">
                                <img
                                    src={
                                        item.list_image_url ??
                                        item.image_url ??
                                        '/images/peternakan.webp'
                                    }
                                    alt={`Kegiatan di ${item.city}`}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                {/* Hover arrow */}
                                <div className="absolute right-3 bottom-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-[#f7ffda] text-[#4b552a] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                    <ArrowUpRight size={16} />
                                </div>
                            </div>
                            <div className="flex grow flex-col p-6">
                                <h3 className="mb-1 text-xl font-bold text-gray-900 transition-colors group-hover:text-[#4b552a]">
                                    {item.city}
                                </h3>
                                {item.location && (
                                    <p className="mb-3 flex items-center gap-1.5 text-xs text-gray-500">
                                        <MapPin size={12} className="shrink-0 text-[#4b552a]" />
                                        <span>{item.location}</span>
                                    </p>
                                )}
                                <p className="mb-6 grow text-sm leading-relaxed text-gray-600">
                                    {cardDescription(item)}
                                </p>
                                <div className="mt-auto w-full rounded-lg bg-[#4b552a] py-2.5 text-center text-sm font-medium text-white transition group-hover:bg-[#3a4220]">
                                    Selengkapnya
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ============ CTA ============ */}
            <section className="bg-white py-16 md:py-20">
                <div className="container mx-auto px-6 md:px-12">
                    <div className="flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-[#4b552a] px-8 py-10 text-white md:flex-row md:items-center md:px-12 md:py-12">
                        <div>
                            <h2 className="max-w-md text-2xl leading-tight font-bold md:text-3xl">
                                Dukung program ini
                            </h2>
                            <p className="mt-2 max-w-md text-sm text-[#f7ffda]/70">
                                Setiap kontribusi membantu memperluas dampak
                                pemberdayaan.
                            </p>
                        </div>
                        <Link
                            href="/kontak"
                            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f7ffda] px-6 py-3 text-sm font-bold text-[#4b552a] transition hover:bg-white"
                        >
                            Hubungi Kami
                            <ArrowUpRight
                                size={16}
                                className="transition-transform group-hover:rotate-45"
                            />
                        </Link>
                    </div>
                </div>
            </section>

            {/* 6. FOOTER */}
            <Footer />
        </div>
    );
}