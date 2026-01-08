"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Icons } from "@/components/icons";

export function TrustBadges() {
    const wrapper = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        // Infinite Marquee
        gsap.to(".marquee-track", {
            xPercent: -50,
            ease: "none",
            duration: 30, // Slow & elegant
            repeat: -1
        });
    }, { scope: wrapper });

    const items = [
        "Sustainably Sourced from MSC Certified Fisheries",
        "•",
        "24-Hour Dock to Door Delivery",
        "•",
        "Sashimi Grade Freshness Guaranteed",
        "•",
        "Zero-Waste Packaging Initiative",
        "•",
        "Chef-Curated Selection",
        "•"
    ];

    return (
        <section ref={wrapper} className="py-6 border-b border-gray-100 bg-[#FBFBF9] overflow-hidden whitespace-nowrap">
            <div className="marquee-track inline-flex items-center gap-12 lg:gap-24 pl-4">
                {[...items, ...items, ...items, ...items].map((text, i) => (
                    <span key={i} className={`text-xs lg:text-sm uppercase tracking-[0.2em] font-medium ${text === "•" ? "text-[var(--color-terracotta)]" : "text-gray-500"
                        }`}>
                        {text}
                    </span>
                ))}
            </div>
        </section>
    );
}
