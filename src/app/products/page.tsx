"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Icons } from "@/components/icons";
import type { Product } from "@/lib/types";

const filters = {
    categories: [
        { label: "All Products", value: "all" },
        { label: "Fresh Fish", value: "fresh-fish" },
        { label: "Shellfish", value: "shellfish" },
        { label: "Sushi Grade", value: "sushi-grade" },
        { label: "Smoked & Cured", value: "smoked" },
        { label: "Pantry", value: "pantry" },
    ],
    sort: [
        { label: "Newest Arrivals", value: "newest" },
        { label: "Price: Low to High", value: "price-low" },
        { label: "Price: High to Low", value: "price-high" },
    ]
};

const FilterPanel = ({
    isOpen,
    onClose,
    activeCategory,
    setActiveCategory,
}: {
    isOpen: boolean;
    onClose: () => void;
    activeCategory: string;
    setActiveCategory: (v: string) => void;
}) => {
    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* Panel */}
            <aside
                className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white shadow-2xl transition-[clip-path] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                style={{
                    clipPath: isOpen ? 'circle(150% at 100% 50%)' : 'circle(0% at 100% 50%)'
                }}
            >
                <div className="h-full flex flex-col">
                    <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-2xl font-serif">Filter Products</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <Icons.ArrowRight className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-10">
                        {/* Categories */}
                        <div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-[#E05F36] mb-6">Category</h3>
                            <div className="flex flex-col gap-3">
                                {filters.categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        onClick={() => { setActiveCategory(cat.value); onClose(); }}
                                        className={`text-left py-3 px-4 rounded-xl transition-all text-lg ${activeCategory === cat.value
                                            ? 'bg-[#FFF9F5] text-[#E05F36] font-medium pl-6 border-l-4 border-[#E05F36]'
                                            : 'text-gray-600 hover:bg-gray-50 hover:pl-6'
                                            }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Example Additional Filters */}
                        <div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Price Range</h3>
                            <div className="flex gap-4">
                                <input type="number" placeholder="Min" className="w-full p-3 bg-gray-50 rounded-lg border-none" />
                                <input type="number" placeholder="Max" className="w-full p-3 bg-gray-50 rounded-lg border-none" />
                            </div>
                        </div>
                    </div>

                    <div className="p-8 border-t border-gray-100">
                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-[#2E2D2A] text-white font-bold uppercase tracking-widest hover:bg-[#E05F36] transition-colors"
                        >
                            View Results
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

function ProductsContent() {
    const searchParams = useSearchParams();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
    const [filterOpen, setFilterOpen] = useState(false);
    const [sortBy, setSortBy] = useState("newest");

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            try {
                const res = await fetch('/api/products');
                const data = await res.json();
                setProducts(data.products || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, []);

    // Scroll lock when filter is open
    useEffect(() => {
        if (filterOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
            // remove style attribute to be clean
            document.body.removeAttribute('style');
        }
    }, [filterOpen]);

    return (
        <div className="main-wrapper bg-[var(--bg)]">
            <Navbar />

            <FilterPanel
                isOpen={filterOpen}
                onClose={() => setFilterOpen(false)}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
            />

            {/* Main Content Area */}
            <div className="min-h-screen">
                {/* Shop Header */}
                <header className="px-6 md:px-12 py-12 md:py-20 border-b border-[var(--border-light)] bg-white">
                    <div className="max-w-[1400px] mx-auto">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6 uppercase tracking-widest text-xs">
                            <span className="hover:text-[#E05F36] cursor-pointer">Home</span>
                            <span className="text-gray-300">/</span>
                            <span className="text-black font-bold">Shop</span>
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                            <div>
                                <h1 className="text-5xl md:text-7xl font-serif mb-4 text-[#2E2D2A]">
                                    {activeCategory === 'all' ? 'All Products' : filters.categories.find(c => c.value === activeCategory)?.label}
                                </h1>
                                <p className="text-gray-500 max-w-xl text-lg leading-relaxed">
                                    Sustainably sourced, premium quality seafood delivered directly to your kitchen.
                                </p>
                            </div>

                            <button
                                onClick={() => setFilterOpen(true)}
                                className="flex items-center gap-3 px-8 py-4 bg-[#2E2D2A] text-white rounded-none hover:bg-[#E05F36] transition-colors group"
                            >
                                <span className="uppercase tracking-widest text-sm font-bold">Filter & Sort</span>
                                <Icons.Menu className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Grid */}
                <div className="p-6 md:p-12">
                    <div className="max-w-[1400px] mx-auto">
                        {loading ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
                                {[...Array(8)].map((_, i) => (
                                    <div key={i} className="animate-pulse">
                                        <div className="aspect-[3/4] bg-gray-100 mb-6" />
                                        <div className="h-4 bg-gray-100 w-3/4 mb-3" />
                                        <div className="h-4 bg-gray-100 w-1/4" />
                                    </div>
                                ))}
                            </div>
                        ) : products.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-32 text-center border-t border-gray-100 mt-10">
                                <div className="text-[#E05F36] mb-6 flex justify-center opacity-20">
                                    <Icons.Bag className="w-24 h-24" />
                                </div>
                                <h3 className="text-2xl font-serif mb-2">No products found</h3>
                                <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <ProductsContent />
        </Suspense>
    );
}
