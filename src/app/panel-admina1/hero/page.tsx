"use client";

import { useState } from "react";
import { Plus, Image as ImageIcon, Monitor, Smartphone } from "lucide-react";

export default function HeroSlidesPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Hero Slides</h2>
                    <p className="text-gray-500 mt-1">Manage the main homepage carousel.</p>
                </div>
                <button className="btn bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-primary/25">
                    <Plus size={20} />
                    Add Slide
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Mock Slide Card */}
                <div className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                    <div className="aspect-video bg-gray-100 relative">
                        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                            <ImageIcon size={32} />
                        </div>
                        {/* Overlay Status */}
                        <div className="absolute top-2 right-2 px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-md shadow-sm">
                            Active
                        </div>
                    </div>
                    <div className="p-4 space-y-2">
                        <h3 className="font-bold text-gray-900">Summer Promotion</h3>
                        <p className="text-sm text-gray-500 line-clamp-2">Premium Atlantic Salmon - Fresh from the sea to your door.</p>

                        <div className="pt-4 flex items-center justify-between border-t border-gray-100 mt-4">
                            <div className="flex gap-2">
                                <span className="p-1.5 rounded-md bg-gray-50 text-gray-400" title="Desktop"><Monitor size={14} /></span>
                                <span className="p-1.5 rounded-md bg-gray-50 text-gray-400" title="Mobile"><Smartphone size={14} /></span>
                            </div>
                            <button className="text-sm font-medium text-primary hover:underline">Edit Slide</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
