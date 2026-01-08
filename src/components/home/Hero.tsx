"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Icons } from "@/components/icons";
import { HeroSlide } from "@/lib/types";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// Google Font for the script text - ensuring we load it if not present, 
// but typically this should be in layout. For now we assume a script font class or inline style.

const DEFAULT_SLIDES: HeroSlide[] = [
    {
        id: "default-1",
        title_line_1: "Atlantic",
        title_line_2: "Salmon",
        subtitle: "Premium Cut",
        description: "Our Atlantic Salmon is renowned for its rich flavor and tender texture, perfect for any gourmet dish.",
        image_url: "/hero-salmon.png", // Use the local realistic image
        button_text: "Order Now",
        button_link: "/products/atlantic-salmon",
        floating_tag_text: "Size: Up to 150cm", // Repurposing fields for the "Info" section
        floating_tag_subtext: "Weight: Up to 36kg",
        theme_color: "#E05F36",
        sort_order: 1,
        is_active: true,
        created_at: new Date().toISOString()
    }
];

interface HeroProps {
    slides?: HeroSlide[];
}

export function Hero({ slides = [] }: HeroProps) {
    const activeSlides = slides.length > 0 ? slides : DEFAULT_SLIDES;
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const container = useRef<HTMLDivElement>(null);
    const slide = activeSlides[currentSlide];

    // Initial Animation
    useGSAP(() => {
        const tl = gsap.timeline();
        animateIn(tl);
    }, { scope: container });

    const animateIn = (tl: gsap.core.Timeline) => {
        // Text "Atlantic" (Script)
        tl.from(".hero-script-text", {
            x: -50,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        }, 0)

            // Text "Salmon" (Big Bold)
            .from(".hero-big-text", {
                y: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            }, 0.2)

            // Image Scale/Fade
            .from(".hero-image-main", {
                scale: 0.8,
                rotation: -5,
                opacity: 0,
                duration: 1.2,
                ease: "power2.out"
            }, 0.1)

            // Info Side Panel
            .from(".hero-info-item", {
                x: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power2.out"
            }, 0.5);
    };

    const changeSlide = (direction: 'next' | 'prev') => {
        if (isAnimating) return;
        setIsAnimating(true);
        const nextIndex = direction === 'next'
            ? (currentSlide + 1) % activeSlides.length
            : (currentSlide - 1 + activeSlides.length) % activeSlides.length;

        const tl = gsap.timeline({
            onComplete: () => {
                setCurrentSlide(nextIndex);
                setIsAnimating(false);
            }
        });

        // Animate OUT
        tl.to(".hero-content-wrapper", {
            opacity: 0,
            y: -20,
            duration: 0.5,
            ease: "power2.in"
        });
    };

    useGSAP(() => {
        if (isAnimating) return;

        // Reset and Animate IN
        gsap.set(".hero-content-wrapper", { opacity: 1, y: 0 });
        const tl = gsap.timeline();
        // Re-run selective animations or full animateIn if we want the full effect
        // For smoother transitions, we might interpret "animateIn" slightly differently or just fade in.
        // Let's do a quick fade/slide up for re-entry to keep it snappy.
        tl.fromTo(".hero-content-wrapper",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
        );

    }, { scope: container, dependencies: [currentSlide] });

    return (
        <section ref={container} className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[#EFEEE5] pt-20">
            {/* Texture overlay if needed */}
            <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] pointer-events-none" />

            <div className="container relative z-10 h-full flex flex-col justify-center min-h-[80vh]">

                <div className="hero-content-wrapper grid lg:grid-cols-12 gap-8 items-center w-full">

                    {/* LEFT / CENTER MAIN CONTENT */}
                    <div className="lg:col-span-8 relative">

                        {/* Script Title */}
                        <h2 className="hero-script-text font-script text-5xl lg:text-8xl text-[var(--color-golden-orange-500)] mb-[-20px] relative z-20 pl-6 lg:pl-10 rotate-[-5deg]" style={{ fontFamily: '"Dancing Script", cursive' }}>
                            {slide.title_line_1}
                        </h2>

                        {/* Big Bold Title */}
                        <h1 className="hero-big-text text-[13vw] lg:text-[10rem] leading-[0.8] font-black uppercase tracking-tighter text-[#008f98] relative z-10 mix-blend-multiply">
                            {slide.title_line_2}
                        </h1>

                        {/* Main Image - Absolute positioned to overlap text nicely */}
                        <div className="hero-image-main relative w-full h-[40vh] lg:h-[60vh] mt-[-10%] lg:mt-[-15%] z-30 pointer-events-none">
                            <Image
                                src={slide.image_url.startsWith('http') || slide.image_url.startsWith('/') ? slide.image_url : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${slide.image_url}`}
                                alt={slide.title_line_1}
                                fill
                                className="object-contain drop-shadow-2xl"
                                priority
                                unoptimized
                            />
                        </div>

                        {/* CTA Button */}
                        <div className="mt-8 pl-12 relative z-40">
                            <Link
                                href={slide.button_link}
                                className="inline-flex items-center justify-center px-10 py-4 bg-[#E05F36] text-white font-bold rounded-full uppercase tracking-widest hover:bg-[#c94e2a] transition-all hover:scale-105 shadow-xl"
                            >
                                {slide.button_text}
                            </Link>
                        </div>
                    </div>

                    {/* RIGHT INFO SIDEBAR */}
                    <div className="lg:col-span-4 flex flex-col justify-center space-y-12 pl-10 border-l border-[#000000]/10 border-dashed">

                        {/* Description */}
                        <div className="hero-info-item">
                            <p className="text-lg text-gray-600 leading-relaxed font-medium max-w-sm">
                                {slide.description}
                            </p>
                        </div>

                        {/* Specs (Mapping floating tags to 'Size'/'Weight' visually) */}
                        <div className="space-y-8">
                            {slide.floating_tag_text && (
                                <div className="hero-info-item">
                                    <h3 className="text-[#E05F36] font-black text-2xl uppercase tracking-wider mb-1">
                                        Size
                                    </h3>
                                    <p className="text-gray-500 text-lg font-mono">{slide.floating_tag_text.replace('Size:', '')}</p>
                                </div>
                            )}

                            {slide.floating_tag_subtext && (
                                <div className="hero-info-item">
                                    <h3 className="text-[#E05F36] font-black text-2xl uppercase tracking-wider mb-1">
                                        Weight
                                    </h3>
                                    <p className="text-gray-500 text-lg font-mono">{slide.floating_tag_subtext.replace('Weight:', '')}</p>
                                </div>
                            )}

                            <div className="hero-info-item">
                                <h3 className="text-[#E05F36] font-black text-2xl uppercase tracking-wider mb-1">
                                    Nutrition
                                </h3>
                                <p className="text-gray-500 text-sm max-w-xs">
                                    High in omega-3 fatty acids, protein, and vitamin D.
                                </p>
                            </div>
                        </div>

                    </div>

                </div>

                {/* Navigation Controls (Bottom Right) */}
                <div className="absolute bottom-10 right-10 flex gap-4 z-50">
                    <button
                        onClick={() => changeSlide('prev')}
                        className="w-14 h-14 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-800 hover:text-white transition-all"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={() => changeSlide('next')}
                        className="w-14 h-14 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-800 hover:text-white transition-all"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>

                {/* Decorative floating number */}
                <div className="absolute top-32 left-10 text-[10rem] font-black text-black/5 pointer-events-none select-none">
                    0{currentSlide + 1}
                </div>

            </div>

            {/* Quick manual font injection if needed, though best in layout */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap');
            `}</style>
        </section>
    );
}
