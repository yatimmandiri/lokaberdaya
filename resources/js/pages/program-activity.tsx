import { Head, Link } from '@inertiajs/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import type { Program, ProgramActivity } from '@/types/content';
import { activityDetailValue, isActivitySummaryLine } from '@/lib/utils';
import {
    ArrowLeft,
    ArrowUpRight,
    MapPin,
    Tag,
    Calendar,
    Users,
    Maximize,
    TrendingUp,
    Info,
} from 'lucide-react';

type Props = {
    program: Program;
    activity: ProgramActivity;
};

export default function ProgramActivityPage({ program, activity }: Props) {
    const paragraphs = (activity.long_description ?? '')
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    const details = activity.detail_items ?? [];

    const summaryData = {
        location: activityDetailValue(details, 'Lokasi', '—'),
        startProgram: activityDetailValue(details, 'Start Program', '—'),
        landArea: activityDetailValue(details, 'Luasan Lahan', '—'),
        totalHarvest: activityDetailValue(details, 'Total Hasil Panen', '—'),
        beneficiaries: activityDetailValue(details, 'Jumlah PM', '—'),
    };
    const extraDetails = details.filter((line) => !isActivitySummaryLine(line));

    const interventionTitle =
        activity.intervention_title?.trim() || 'Intervensi Indonesia Berdaya';
    const interventionDescription =
        activity.intervention_description?.trim() ?? '';

    const testimonialQuote = activity.testimonial_quote?.trim() ?? '';
    const testimonialAuthor = activity.testimonial_author?.trim() ?? '';
    const testimonialImage = activity.testimonial_image_url;
    
    // Cek apakah ada data testimoni untuk ditampilkan
    const showTestimonial = Boolean(
        testimonialQuote || testimonialAuthor || testimonialImage,
    );

    return (
        <div className="min-h-screen bg-[#fafaf7] font-sans text-gray-800 selection:bg-[#4b552a] selection:text-[#f7ffda]">
            <Head
                title={`${activity.city} - ${program.page_title ?? program.title} - Loka Berdaya Amerta`}
            />

            <Navbar />

            {/* --- HERO SECTION (CENTER LAYOUT) --- */}
            <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
                <div className="container mx-auto px-6 md:px-12">
                    
                    {/* Breadcrumb */}
                    <nav className="mb-12 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-500 md:justify-start">
                        <Link href="/" className="hover:text-[#4b552a]">
                            Beranda
                        </Link>
                        <span className="text-gray-300">/</span>
                        <Link
                            href={`/program/${program.slug}`}
                            className="hover:text-[#4b552a]"
                        >
                            {program.title}
                        </Link>
                        <span className="text-gray-300">/</span>
                        <span className="font-medium text-gray-900">
                            {activity.city}
                        </span>
                    </nav>

                    {/* Konten Utama Tengah */}
                    <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
                        
                        {/* Badge Kategori */}
                        {activity.category && (
                            <div className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-[#4b552a]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#4b552a] uppercase">
                                <Tag size={12} />
                                {activity.category}
                            </div>
                        )}

                        {/* Judul Utama */}
                        <h1 className="mb-4 text-[clamp(2.5rem,5vw,4rem)] leading-[1.1] font-bold tracking-tight text-[#4b552a]">
                            {activity.city}
                        </h1>

                        {/* Deskripsi Singkat */}
                        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-gray-600">
                            {program.page_title ?? program.title}
                        </p>

                        {/* Gambar Utama (Hero Image) */}
                        <div className="relative mb-10 w-full overflow-hidden rounded-3xl shadow-lg">
                            <img
                                src={
                                    activity.image_url ??
                                    program.hero_image_url ??
                                    '/images/agriculture.webp'
                                }
                                alt={`Kegiatan di ${activity.city}`}
                                className="h-[300px] w-full object-cover md:h-[500px]"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-black/50 to-transparent" />
                            
                            {/* Overlay Lokasi di dalam Gambar */}
                            <div className="absolute bottom-6 left-6 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 backdrop-blur-sm">
                                <MapPin size={14} className="text-[#4b552a]" />
                                <span className="text-[11px] font-bold tracking-widest text-[#4b552a] uppercase">
                                    {activity.city}
                                </span>
                            </div>
                        </div>

                        {/* Tombol Aksi (Desain Baru yang Lebih Seimbang & Lebar) */}
                        <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-3 sm:flex-row">
                            {/* Tombol Kembali */}
                            <Link
                                href={`/program/${program.slug}`}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#4b552a] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#3a4220] sm:w-1/2"
                            >
                                <ArrowLeft
                                    size={18}
                                    className="transition-transform group-hover:-translate-x-1"
                                />
                                Kembali ke Program
                            </Link>
                            
                            {/* Tombol Dukung */}
                            <Link
                                href="/kontak"
                                className="group flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-4 text-sm font-bold text-[#4b552a] shadow-sm transition hover:border-[#4b552a] hover:bg-[#fafaf7] sm:w-1/2"
                            >
                                Dukung Program
                                <ArrowUpRight
                                    size={18}
                                    className="transition-transform group-hover:rotate-45"
                                />
                            </Link>
                        </div>

                    </div>
                </div>
            </section>

            {/* --- DETAIL & SUMMARY SECTION --- */}
            <section className="py-16 md:py-24 border-t border-gray-200/60">
                <div className="container mx-auto px-6 md:px-12">
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-14">
                        {/* Kolom Kiri: Deskripsi Panjang */}
                        <div className="md:col-span-7">
                            <div className="mb-6 text-[11px] font-bold tracking-[0.25em] text-[#9c8e4d] uppercase">
                                Deskripsi Program
                            </div>
                            <div className="space-y-6 text-base leading-[1.8] whitespace-pre-wrap text-gray-700 md:text-lg">
                                {paragraphs.map((paragraph, index) => (
                                    <p key={index}>{paragraph}</p>
                                ))}
                            </div>

                            {interventionDescription && (
                                <div className="mt-12">
                                    <h2 className="mb-4 text-2xl font-bold text-gray-900">
                                        {interventionTitle}
                                    </h2>
                                    <p className="text-base leading-relaxed whitespace-pre-wrap text-gray-700">
                                        {interventionDescription}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Kolom Kanan: Panel Ringkasan (Tabel) */}
                        <div className="md:col-span-5">
                            <div className="sticky top-28 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h3 className="mb-6 text-lg font-bold text-gray-900">
                                    Ringkasan Program
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <MapPin size={16} className="shrink-0 text-[#4b552a]" />
                                            <span>Lokasi</span>
                                        </div>
                                        <span className="text-right text-sm font-bold text-gray-900">
                                            {summaryData.location}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Calendar size={16} className="text-[#4b552a]" />
                                            <span>Start Program</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">
                                            {summaryData.startProgram}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Maximize size={16} className="text-[#4b552a]" />
                                            <span>Luasan Lahan</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">
                                            {summaryData.landArea}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <TrendingUp size={16} className="text-[#4b552a]" />
                                            <span>Total Hasil Panen</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">
                                            {summaryData.totalHarvest}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Users size={16} className="text-[#4b552a]" />
                                            <span>Total Penerima Manfaat</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">
                                            {summaryData.beneficiaries}
                                        </span>
                                    </div>

                                    {extraDetails.map((line, index) => (
                                        <div
                                            key={index}
                                            className="flex items-start justify-between gap-4 border-t border-gray-100 pt-3"
                                        >
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Info size={16} className="shrink-0 text-[#4b552a]" />
                                                <span>Detail Tambahan</span>
                                            </div>
                                            <span className="text-right text-sm font-bold text-gray-900">
                                                {line}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- TESTIMONIAL SECTION (DINAMIS) --- */}
            {showTestimonial && (
                <section className="bg-white py-16 md:py-24 border-t border-gray-200/60">
                    <div className="container mx-auto px-6 md:px-12">
                        
                        {/* 
                          Logika Grid: 
                          Jika ada gambar -> 2 Kolom.
                          Jika tidak ada gambar -> 1 Kolom terpusat dengan max-width.
                        */}
                        <div className={`mx-auto flex flex-col items-center justify-center ${
                            testimonialImage 
                                ? 'md:grid md:grid-cols-2 md:gap-16 md:items-center' 
                                : 'max-w-3xl text-center'
                        }`}>
                            
                            {/* Render Gambar HANYA jika URL gambar ada */}
                            {testimonialImage && (
                                <div className="w-full max-w-md mx-auto md:max-w-none">
                                    <img
                                        src={testimonialImage}
                                        alt={testimonialAuthor || 'Penerima Manfaat'}
                                        className="w-full rounded-3xl object-cover shadow-lg"
                                    />
                                </div>
                            )}

                            {/* Blok Teks Testimoni */}
                            <div className={`relative ${
                                !testimonialImage 
                                    ? 'bg-[#fafaf7] p-8 md:p-12 rounded-3xl border border-gray-100 w-full shadow-sm' 
                                    : ''
                            }`}>
                                
                                {/* Ikon Kutipan (SVG) */}
                                <div className={`text-[#9c8e4d] ${!testimonialImage ? 'mb-4 flex justify-center' : 'mb-6'}`}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="opacity-80">
                                        <path d="M14.017 21L16.57 12.658H11.673V3H23V12.658L20.447 21H14.017ZM3.34399 21L5.89699 12.658H1V3H12.327V12.658L9.77399 21H3.34399Z" />
                                    </svg>
                                </div>

                                {testimonialQuote && (
                                    <p className={`text-xl leading-relaxed text-gray-800 italic md:text-2xl ${
                                        !testimonialImage ? 'mb-8' : 'mb-6'
                                    }`}>
                                        "{testimonialQuote}"
                                    </p>
                                )}
                                
                                <div className={!testimonialImage ? 'flex flex-col items-center' : ''}>
                                    {testimonialAuthor && (
                                        <p className="font-bold text-[#4b552a] text-lg">
                                            {testimonialAuthor}
                                        </p>
                                    )}
                                    <p className="text-sm font-medium text-gray-500 mt-1">
                                        Penerima Manfaat Program
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>
            )}

            <Footer />
        </div>
    );
}