"use client";

import Link from "next/link";
import Image from "next/image";

const categories = [
    {
        name: "Fresh Fish",
        slug: "fresh-fish",
        image: "https://images.unsplash.com/photo-1544551763-46a013bb5f71?w=800&fit=crop",
        count: "12 Products"
    },
    {
        name: "Shellfish",
        slug: "shellfish",
        image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&fit=crop",
        count: "8 Products"
    },
    {
        name: "Caviar",
        slug: "caviar",
        image: "https://images.unsplash.com/photo-1555126634-323283e090fa?w=800&fit=crop",
        count: "3 Selections"
    }
];

export function CategoryShowcase() {
    return (
        <section className="py-24 bg-white">
            <div className="container">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 block mb-4">
                            Explore
                        </span>
                        <h2 className="text-4xl font-serif text-[var(--color-golden-orange-900)]">
                            Shop by Category
                        </h2>
                    </div>
                    <Link
                        href="/products"
                        className="hidden lg:inline-block border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-500 hover:text-[var(--color-terracotta)] hover:border-[var(--color-terracotta)] transition-all"
                    >
                        View All
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {categories.map((cat, i) => (
                        <Link
                            href={`/products?category=${cat.slug}`}
                            key={i}
                            className="group relative block aspect-[3/4] lg:aspect-[4/5] overflow-hidden"
                        >
                            <Image
                                src={cat.image}
                                alt={cat.name}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />

                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-70 transition-opacity" />

                            <div className="absolute bottom-8 left-8 text-white">
                                <span className="block text-xs font-bold uppercase tracking-widest mb-2 opacity-80">
                                    {cat.count}
                                </span>
                                <h3 className="text-3xl font-serif">
                                    {cat.name}
                                </h3>
                            </div>

                            {/* Button imitation */}
                            <div className="absolute top-8 right-8 w-12 h-12 bg-white/10 backdrop-blur rounded-full flex items-center justify-center opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white w-5 h-5">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
