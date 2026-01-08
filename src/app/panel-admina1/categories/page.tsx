"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, GripVertical, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { ADMIN_URL } from "@/lib/config";
import clsx from "clsx";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/admin/categories");
            if (res.ok) {
                const data = await res.json();
                setCategories(data.categories || []);
            }
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will delete the category.")) return;
        try {
            await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
            setCategories(categories.filter(c => c.id !== id));
        } catch (error) {
            console.error("Delete failed:", error);
        }
    };

    const filtered = categories.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Categories</h2>
                    <p className="text-gray-500 mt-1">Organize your products into catalog categories.</p>
                </div>
                <button
                    disabled
                    className="btn bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-primary/25 opacity-70 cursor-not-allowed"
                >
                    <Plus size={20} />
                    Add Category
                </button>
            </div>

            <div className="bg-white border border-gray-200 p-4 rounded-2xl flex items-center shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search categories..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50 focus:bg-white transition-all"
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-400 animate-pulse">Loading categories...</div>
            ) : (
                <div className="space-y-4">
                    {filtered.map((category) => (
                        <div key={category.id} className="group bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all">
                            <div className="cursor-grab text-gray-300 hover:text-gray-500">
                                <GripVertical size={20} />
                            </div>

                            <div className="w-16 h-16 rounded-lg bg-gray-100 relative overflow-hidden flex-shrink-0 border border-gray-100">
                                {category.image_url ? (
                                    <Image
                                        src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${category.image_url}`}
                                        alt={category.name}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <ImageIcon size={20} />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-900">{category.name}</h3>
                                <p className="text-sm text-gray-500 truncate">{category.description || "No description"}</p>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 text-gray-400 hover:text-primary hover:bg-blue-50 rounded-lg transition-colors">
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(category.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="text-center py-10 text-gray-500 bg-white border border-gray-200 rounded-xl border-dashed">
                            No categories found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
