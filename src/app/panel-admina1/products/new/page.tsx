"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Save, Loader2, Layers } from "lucide-react";
import { ImageUpload, MultiImageUpload } from "@/components/admin/ImageUpload";
import type { Category } from "@/lib/types";
import { ADMIN_URL } from "@/lib/config";
import clsx from "clsx";

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        compare_price: "",
        stock: "0",
        category_id: "",
        origin: "",
        catch_method: "",
        weight_unit: "kg",
        is_featured: false,
        is_active: true,
        image_url: "",
        images: [] as string[]
    });

    useEffect(() => {
        // Fetch categories for the select dropdown
        const fetchCategories = async () => {
            try {
                const res = await fetch("/api/admin/categories");
                const data = await res.json();
                setCategories(data.categories || []);
            } catch (error) {
                console.error("Failed to fetch categories", error);
            }
        };
        fetchCategories();
    }, []);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                compare_price: formData.compare_price ? parseFloat(formData.compare_price) : null,
                stock: parseInt(formData.stock),
            };

            const res = await fetch("/api/admin/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to create product");
            }

            router.push(`${ADMIN_URL}/products`);
            router.refresh();
        } catch (error: any) {
            console.error("Error creating product:", error);
            alert(`Failed to create product: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-[80px] z-30 bg-white/80 backdrop-blur-md py-4 px-8 -mx-8 border-b border-gray-200 shadow-sm mb-8 transition-all">
                <div className="flex items-center gap-4">
                    <Link
                        href={`${ADMIN_URL}/products`}
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Add New Product</h1>
                        <p className="text-sm text-gray-500">Create a new item in your inventory</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all text-sm font-medium bg-white"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        Save Product
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* General Info Card */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                        <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
                            <Layers className="text-primary" size={20} />
                            <h3 className="text-lg font-bold text-gray-900">General Information</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-gray-400"
                                    placeholder="e.g. Premium Atlantic Salmon"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea
                                    rows={6}
                                    value={formData.description}
                                    onChange={(e) => handleChange("description", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-gray-400 resize-none"
                                    placeholder="Describe your product..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Pricing & Stock Card */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-6">Pricing & Inventory</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Base Price ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.price}
                                    onChange={(e) => handleChange("price", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Compare Price ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.compare_price}
                                    onChange={(e) => handleChange("compare_price", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
                                <input
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) => handleChange("stock", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Unit</label>
                                <select
                                    value={formData.weight_unit}
                                    onChange={(e) => handleChange("weight_unit", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="kg">Kilogram (kg)</option>
                                    <option value="g">Gram (g)</option>
                                    <option value="lb">Pound (lb)</option>
                                    <option value="oz">Ounce (oz)</option>
                                    <option value="item">Per Item</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Attributes Card */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-6">Product Attributes</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Origin / Provenance</label>
                                <input
                                    type="text"
                                    value={formData.origin}
                                    onChange={(e) => handleChange("origin", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                    placeholder="e.g. Norway, Atlantic"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Catch Method</label>
                                <input
                                    type="text"
                                    value={formData.catch_method}
                                    onChange={(e) => handleChange("catch_method", e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                    placeholder="e.g. Wild Caught, Farmed"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Media & Organization */}
                <div className="space-y-8">
                    {/* Media Card */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-6">Product Media</h3>

                        <ImageUpload
                            label="Main Image"
                            value={formData.image_url}
                            onChange={(url) => handleChange("image_url", url)}
                        />

                        <div className="pt-4 border-t border-gray-100">
                            <MultiImageUpload
                                label="Gallery / Hover Images"
                                values={formData.images}
                                onChange={(urls) => handleChange("images", urls)}
                            />
                        </div>
                    </div>

                    {/* Organization Card */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-6">Organization</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                            <select
                                value={formData.category_id}
                                onChange={(e) => handleChange("category_id", e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
                            >
                                <option value="">Select a category...</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                                {/* Fallback hardcoded values if no categories fetched */}
                                <option value="fresh-fish">Fresh Fish</option>
                                <option value="shellfish">Shellfish</option>
                                <option value="caviar">Caviar</option>
                            </select>
                        </div>

                        <div className="space-y-4 pt-4">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={clsx(
                                    "w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-colors",
                                    formData.is_featured ? "bg-primary border-primary" : "bg-gray-50 group-hover:border-primary/50"
                                )}>
                                    {formData.is_featured && <Layers size={12} className="text-white" />}
                                </div>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={formData.is_featured}
                                    onChange={(e) => handleChange("is_featured", e.target.checked)}
                                />
                                <span className="text-sm text-gray-700 group-hover:text-primary transition-colors">Featured Product</span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={clsx(
                                    "w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-colors",
                                    formData.is_active ? "bg-green-500 border-green-500" : "bg-gray-50 group-hover:border-green-500/50"
                                )}>
                                    {formData.is_active && <Layers size={12} className="text-white" />}
                                </div>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={formData.is_active}
                                    onChange={(e) => handleChange("is_active", e.target.checked)}
                                />
                                <span className="text-sm text-gray-700 group-hover:text-green-600 transition-colors">Active (Online)</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
