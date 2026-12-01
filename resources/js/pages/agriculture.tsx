import { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import type { Program } from '@/types/content';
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

/* ---------- HOOKS ---------- */
function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.12) {
    const ref = useRef<T>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setVisible(true);
                    obs.unobserve(el);
                }
            },
            { threshold },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [threshold]);
    return [ref, visible] as const;
}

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

type Props = { program: Program };

/* ---------- SPLIT WORD ---------- */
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

export default function Agriculture({ program }: Props) {
    const scrollY = useScrollY();
    const [statsRef, statsVis] = useReveal();
    const [activitiesRef, activitiesVis] = useReveal();

    const heroParallax = Math.min(scrollY * 0.2, 120);

    const activities = program.activities ?? [];
    const stats = program.stats ?? [];

    return (
        <div className="min-h-screen bg-[#f7ffda] font-sans text-gray-800 selection:bg-[#4b552a] selection:text-[#f7ffda]">
            <Head
                title={`${program.page_title ?? program.title} - Loka Berdaya Amerta`}
            />

            <style>{`
                @keyframes wordUp { from { transform: translateY(110%);} to { transform: translateY(0);} }
                @keyframes fadeUp { from {opacity:0;transform:translateY(20px);} to {opacity:1;transform:translateY(0);} }
                @keyframes drawLine { from { transform: scaleX(0);} to { transform: scaleX(1);} }
                @keyframes floaty { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
                .animate-floaty { animation: floaty 6s ease-in-out infinite; }
            `}</style>

            <Navbar transparent />

            {/* ============ HERO ============ */}
            <section className="relative flex min-h-[75vh] w-full items-center overflow-hidden pt-32 pb-36 md:pt-40 md:pb-44">
                {/* Background Image & Overlay */}
                <div className="absolute inset-0">
                    <img
                        src={program.hero_image_url ?? '/images/agriculture.webp'}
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
                    <section
                        ref={statsRef}
                        className="container mx-auto px-6 md:px-12"
                    >
                        <div className="rounded-2xl border border-[#e5e8d8] bg-white p-6 shadow-[0_20px_50px_-12px_rgba(75,85,42,0.15)] md:rounded-[2rem] md:px-12 md:py-10">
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
                                                opacity: statsVis ? 1 : 0,
                                                transform: statsVis
                                                    ? 'none'
                                                    : 'translateY(16px)',
                                                transition: `opacity .6s ${i * 0.08}s ease, transform .6s ${i * 0.08}s ease`,
                                            }}
                                        >
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f7ffda] text-[#4b552a] shadow-sm">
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
                    </section>
                </div>
            )}

            {/* ============ HERO DESCRIPTION (MODERN EDITORIAL) ============ */}
            {program.hero_description && (
                <section className="relative z-10 bg-[#f7ffda] pt-16 pb-4 md:pt-24 md:pb-8">
                    <div className="container mx-auto px-6 md:px-12">
                        <div className="mx-auto max-w-6xl">
                            <div className="relative grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
                                
                                {/* Kiri: Judul & Label Modern */}
                                <div className="lg:col-span-4">
                                    <div className="sticky top-32">
                                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#4b552a]/20 bg-white px-4 py-1.5 shadow-sm">
                                            <span className="h-2 w-2 rounded-full bg-[#9c8e4d] animate-pulse" />
                                            <span className="text-[10px] font-bold tracking-[0.2em] text-[#4b552a] uppercase">
                                                Tentang Program
                                            </span>
                                        </div>
                                        <h2 className="text-3xl font-bold leading-[1.15] tracking-tight text-[#4b552a] md:text-[2.75rem]">
                                            Mewujudkan <br className="hidden lg:block"/> Dampak <br className="hidden lg:block"/> Nyata.
                                        </h2>
                                    </div>
                                </div>

                                {/* Kanan: Teks Deskripsi */}
                                <div className="lg:col-span-8">
                                    <div className="relative pl-6 md:pl-10">
                                        {/* Garis Aksen Vertikal */}
                                        <div className="absolute top-0 bottom-0 left-0 w-px bg-gradient-to-b from-[#4b552a] via-[#4b552a]/40 to-transparent" />
                                        
                                        <div
                                            className="
                                                prose prose-lg max-w-none text-gray-700
                                                [&_p]:mb-6 [&_p:last-child]:mb-0
                                                [&_p]:leading-[1.85] [&_p]:font-normal
                                                [&_strong]:font-bold [&_strong]:text-[#4b552a]
                                            "
                                            dangerouslySetInnerHTML={{
                                                __html: program.hero_description,
                                            }}
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ============ KEGIATAN ============ */}
            {activities.length > 0 && (
                <section
                    id="kegiatan"
                    ref={activitiesRef}
                    className="bg-[#f7ffda] pt-4 pb-16 md:pt-8 md:pb-24"
                >
                    <div className="container mx-auto px-6 md:px-12">
                        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <div className="mb-2 text-[11px] font-bold tracking-[0.25em] text-[#9c8e4d] uppercase">
                                    Di Lapangan
                                </div>
                                <h2 className="text-3xl leading-tight font-bold text-gray-900 md:text-[2.5rem]">
                                    Kegiatan Kami
                                </h2>
                                <p className="mt-2 max-w-md text-sm text-gray-600">
                                    Program yang sudah berjalan di berbagai
                                    wilayah dengan dampak nyata.
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold text-[#4b552a] tabular-nums">
                                    {String(activities.length).padStart(2, '0')}
                                </div>
                                <div className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                                    Lokasi
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                            {activities.map((item, i) => {
                                const excerpt = (item.detail_items ?? []).slice(
                                    0,
                                    2,
                                );
                                const more = Math.max(
                                    (item.detail_items?.length ?? 0) - 2,
                                    0,
                                );
                                return (
                                    <Link
                                        key={item.id}
                                        href={`/program/${program.slug}/${slugify(item.city)}`}
                                        className="group flex flex-col text-left"
                                        style={{
                                            opacity: activitiesVis ? 1 : 0,
                                            transform: activitiesVis
                                                ? 'none'
                                                : 'translateY(20px)',
                                            transition: `opacity .6s ${i * 0.08}s ease, transform .6s ${i * 0.08}s cubic-bezier(.22,.61,.36,1)`,
                                        }}
                                    >
                                        {/* Image */}
                                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
                                            <img
                                                src={
                                                    item.list_image_url ??
                                                    item.image_url ??
                                                    '/images/agriculture.webp'
                                                }
                                                alt={`Kegiatan di ${item.city}`}
                                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                            {/* Location badge */}
                                            <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
                                                <MapPin
                                                    size={12}
                                                    className="text-[#4b552a]"
                                                />
                                                <span className="text-[10px] font-bold tracking-widest text-[#4b552a] uppercase">
                                                    {item.location || item.city}
                                                </span>
                                            </div>
                                            {/* Hover arrow */}
                                            <div className="absolute right-3 bottom-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-[#f7ffda] text-[#4b552a] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                                <ArrowUpRight size={16} />
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="mt-5 flex-1">
                                            <h3 className="mb-2 text-xl font-bold text-gray-900 transition-colors group-hover:text-[#4b552a]">
                                                {item.city}
                                            </h3>
                                            {item.short_description ? (
                                                <p className="text-sm leading-relaxed text-gray-600 line-clamp-3">
                                                    {item.short_description}
                                                </p>
                                            ) : (
                                                <ul className="space-y-2">
                                                    {excerpt.map((d, j) => (
                                                        <li
                                                            key={j}
                                                            className="flex gap-2.5 text-sm leading-relaxed text-gray-600"
                                                        >
                                                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9c8e4d]" />
                                                            <span className="line-clamp-1">
                                                                {d}
                                                            </span>
                                                        </li>
                                                    ))}
                                                    {more > 0 && (
                                                        <li className="pl-4 text-xs font-medium text-[#9c8e4d]">
                                                            +{more} kegiatan lain
                                                        </li>
                                                    )}
                                                </ul>
                                            )}
                                        </div>

                                        {/* Read more */}
                                        <div className="mt-4 flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#4b552a] uppercase">
                                            <span className="relative">
                                                Selengkapnya
                                                <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[#4b552a] transition-transform duration-300 group-hover:scale-x-100" />
                                            </span>
                                            <ArrowRight
                                                size={14}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ============ CTA ============ */}
            <section className="bg-[#f7ffda] pb-16 md:pb-24">
                <div className="container mx-auto px-6 md:px-12">
                    <div className="relative overflow-hidden flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#4b552a] px-8 py-12 text-white md:flex-row md:items-center md:px-14 md:py-16 shadow-2xl">
                        {/* Ornamen CTA */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                        
                        <div className="relative z-10">
                            <h2 className="max-w-md text-3xl leading-tight font-bold md:text-4xl">
                                Dukung program ini
                            </h2>
                            <p className="mt-3 max-w-md text-sm text-[#f7ffda]/80 md:text-base">
                                Setiap kontribusi membantu memperluas dampak
                                pemberdayaan.
                            </p>
                        </div>
                        <Link
                            href="/kontak"
                            className="relative z-10 group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f7ffda] px-8 py-4 text-sm font-bold text-[#4b552a] transition hover:bg-white hover:scale-105 hover:shadow-xl"
                        >
                            Hubungi Kami
                            <ArrowUpRight
                                size={18}
                                className="transition-transform group-hover:rotate-45"
                            />
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}