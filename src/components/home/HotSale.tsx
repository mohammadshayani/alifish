"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

// Mock tabs for now, could be dynamic
const TABS = ["All", "Fresh Fish", "Shellfish", "Specials"];

export function HotSale() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("All");

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            try {
                // In a real app we'd fetch based on tab
                const res = await fetch('/api/products');
                const data = await res.json();
                let filtered = data.products || [];

                if (activeTab !== "All") {
                    // Simple client-side filter mock
                    if (activeTab === "Fresh Fish") filtered = filtered.filter((p: Product) => (typeof p.category === 'string' ? p.category === "Fresh Fish" : p.category?.name === "Fresh Fish") || p.category_id);
                    if (activeTab === "Shellfish") filtered = filtered.filter((p: Product) => (typeof p.category === 'string' ? p.category === "Shellfish" : p.category?.name === "Shellfish"));
                    // Add more logic as needed
                }

                setProducts(filtered.slice(0, 4)); // Show top 4
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, [activeTab]);

    return (
        <section className="py-24 bg-[#FBFBF9]">
            <div className="container">
                <div className="flex flex-col items-center mb-10 text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">
                        Weekly Selection
                    </span>
                    <h2 className="text-3xl lg:text-5xl font-serif text-[var(--color-golden-orange-900)] mb-8">
                        Trending Now
                    </h2>

                    {/* Minimal Tabs */}
                    <div className="flex flex-wrap justify-center gap-8 border-b border-gray-200 pb-1">
                        {TABS.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`text-sm font-medium uppercase tracking-widest pb-4 border-b-2 transition-all ${activeTab === tab
                                    ? "border-[var(--color-terracotta)] text-[var(--color-terracotta)]"
                                    : "border-transparent text-gray-400 hover:text-gray-600"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                    {loading ? (
                        [...Array(4)].map((_, i) => (
                            <div key={i} className="aspect-[3/4] bg-gray-100 animate-pulse" />
                        ))
                    ) : products.length > 0 ? (
                        products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-20 text-gray-400">
                            No products found in this category.
                        </div>
                    )}
                </div>

                <div className="mt-16 text-center">
                    <Link
                        href="/products"
                        className="inline-block border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-500 hover:text-[var(--color-terracotta)] hover:border-[var(--color-terracotta)] transition-all"
                    >
                        View All Products
                    </Link>
                </div>
            </div>
        </section>
    );
}
