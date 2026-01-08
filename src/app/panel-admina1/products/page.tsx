"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search, Edit, Trash2, Filter, MoreHorizontal } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { ADMIN_URL } from "@/lib/config";

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/admin/products");
            const data = await res.json();
            setProducts(data.products || []);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProduct = async (id: string) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        try {
            await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
            setProducts(products.filter(p => p.id !== id));
        } catch (error) {
            console.error("Failed to delete product:", error);
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.category?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Products</h2>
                    <p className="text-gray-500 mt-1">Manage your product inventory and catalogs.</p>
                </div>
                <Link
                    href={`${ADMIN_URL}/products/new`}
                    className="btn bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-primary/25"
                >
                    <Plus size={20} />
                    Add New Product
                </Link>
            </div>

            {/* Filters & Search - Light Theme */}
            <div className="bg-white border border-gray-200 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search products by name, category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/5 transition-all"
                    />
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all shadow-sm">
                        <Filter size={18} />
                        Filters
                    </button>
                    <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all shadow-sm">
                        Sort By
                    </button>
                </div>
            </div>

            {/* Products Table - Light Theme */}
            {loading ? (
                <div className="text-center py-20 text-gray-400 animate-pulse">Loading inventory...</div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left font-sans">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold tracking-wider border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-5">Product</th>
                                <th className="px-6 py-5">Category</th>
                                <th className="px-6 py-5">Price</th>
                                <th className="px-6 py-5">Stock</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-600">
                            {filteredProducts.map((product) => (
                                <tr key={product.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden relative border border-gray-200 group-hover:border-primary/30 transition-colors">
                                                {product.image_url ? (
                                                    <Image
                                                        src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${product.image_url}`}
                                                        alt={product.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-xs text-gray-400">No Img</div>
                                                )}
                                            </div>
                                            <div className="font-medium text-gray-900 group-hover:text-primary transition-colors">{product.name}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                            {typeof product.category === 'string' ? product.category : product.category?.name || 'Uncategorized'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-gray-900 font-medium">${product.price}</td>
                                    <td className="px-6 py-4">
                                        <div className="w-full max-w-[100px] h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                                            <div
                                                className={clsx("h-full rounded-full", product.stock > 10 ? "bg-green-500" : product.stock > 0 ? "bg-yellow-500" : "bg-red-500")}
                                                style={{ width: `${Math.min(100, (product.stock / 50) * 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-500">{product.stock} units</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={clsx(
                                            "px-2.5 py-1 rounded-full text-xs font-semibold border",
                                            product.is_active && product.stock > 0
                                                ? "bg-green-50 text-green-700 border-green-200"
                                                : "bg-red-50 text-red-700 border-red-200"
                                        )}>
                                            {product.is_active && product.stock > 0 ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Link href={`${ADMIN_URL}/products/${product.id}`} className="p-2 hover:bg-white hover:shadow-md rounded-lg text-gray-400 hover:text-gray-900 transition-all border border-transparent hover:border-gray-100">
                                                <Edit size={16} />
                                            </Link>
                                            <button onClick={() => handleDeleteProduct(product.id)} className="p-2 hover:bg-red-50 hover:shadow-md rounded-lg text-gray-400 hover:text-red-500 transition-all border border-transparent hover:border-red-100">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredProducts.length === 0 && (
                        <div className="text-center py-20 text-gray-500">
                            No products found matching your search.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
