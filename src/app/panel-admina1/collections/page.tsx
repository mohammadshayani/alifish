"use client";

import { useState } from "react";
import { Plus, Search, Layers, MoreHorizontal } from "lucide-react";
import { ADMIN_URL } from "@/lib/config";

export default function CollectionsPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Collections</h2>
                    <p className="text-gray-500 mt-1">Curated groups of products for your store.</p>
                </div>
                <button className="btn bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-primary/25">
                    <Plus size={20} />
                    Create Collection
                </button>
            </div>

            <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-200 border-dashed rounded-3xl text-center space-y-4">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                    <Layers size={32} />
                </div>
                <div className="max-w-md">
                    <h3 className="text-lg font-bold text-gray-900">No collections yet</h3>
                    <p className="text-gray-500 mt-1">Collections allow you to group products together for marketing campaigns or seasonal sales.</p>
                </div>
                <button className="text-primary font-medium hover:underline">
                    Create your first collection
                </button>
            </div>
        </div>
    );
}
