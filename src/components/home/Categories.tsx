"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { Icons } from "@/components/icons";

const categories = [
    {
        id: "01",
        name: "Wild Caught Fish",
        slug: "fresh-fish",
        image: "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=1200&h=800&fit=crop",
        desc: "Atlantic Salmon, Bluefin Tuna, Halibut"
    },
    {
        id: "02",
        name: "Premium Shellfish",
        slug: "shellfish",
        image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=1200&h=800&fit=crop",
        desc: "Oysters, Scallops, Tiger Shrimp"
    },
    {
        id: "03",
        name: "Sushi Grade Cuts",
        slug: "sushi-grade",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&h=800&fit=crop",
        desc: "Chef Selected, Sashimi Ready"
    },
    {
        id: "04",
        name: "Cured & Smoked",
        slug: "smoked",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=800&fit=crop",
        desc: "Artisanal Smoked Salmon, Caviar"
    }
];

export function Categories() {
    const [activeImage, setActiveImage] = useState(categories[0].image);
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <section className="relative py-20 lg:py-32 bg-[var(--color-golden-orange-50)] overflow-hidden">

            {/* Background Image Area (Fixed/Sticky feel) */}
            <div className="absolute top-0 right-0 w-full lg:w-1/2 h-full hidden lg:block transition-all duration-700 ease-in-out">
                <Image
                    src={activeImage}
                    alt="Category Preview"
                    fill
                    className="object-cover opacity-20 grayscale transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-golden-orange-50)] to-transparent" />
            </div>

            <div className="container relative z-10">
                <div className="grid lg:grid-cols-2 gap-12">

                    {/* List Area */}
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-terracotta)] mb-12">
                            Our Collections
                        </p>

                        <div className="flex flex-col">
                            {categories.map((cat, index) => (
                                <Link
                                    key={cat.id}
                                    href={`/products?category=${cat.slug}`}
                                    onMouseEnter={() => {
                                        setActiveImage(cat.image);
                                        setActiveIndex(index);
                                    }}
                                    className={`group relative py-10 border-b border-[var(--color-golden-orange-200)] transition-all duration-300 ${activeIndex === index ? 'pl-8' : 'pl-0 hover:pl-4'
                                        }`}
                                >
                                    <div className="flex items-baseline justify-between">
                                        <div className="flex items-baseline gap-6">
                                            <span className={`text-sm font-mono transition-colors ${activeIndex === index ? 'text-[var(--color-terracotta)]' : 'text-gray-400'
                                                }`}>
                                                /{cat.id}
                                            </span>
                                            <h3 className={`text-2xl lg:text-5xl font-serif transition-colors ${activeIndex === index ? 'text-[var(--color-golden-orange-900)] italic' : 'text-gray-400 group-hover:text-gray-600'
                                                }`}>
                                                {cat.name}
                                            </h3>
                                        </div>

                                        <Icons.ArrowRight className={`w-6 h-6 transition-all duration-300 ${activeIndex === index ? 'opacity-100 -rotate-45 text-[var(--color-terracotta)]' : 'opacity-0 -translate-x-4'
                                            }`} />
                                    </div>

                                    <div className={`overflow-hidden transition-all duration-300 ${activeIndex === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'
                                        }`}>
                                        <p className="text-sm text-gray-500 pl-12 max-w-sm">
                                            {cat.desc}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
