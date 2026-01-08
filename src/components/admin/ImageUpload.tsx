"use client";

import { useState, useRef } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import clsx from "clsx";

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    folder?: string;
}

export function ImageUpload({ value, onChange, label = "Upload Image", folder = "products" }: ImageUploadProps) {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            setUploading(true);
            const file = event.target.files?.[0];
            if (!file) return;

            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `${folder}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('alifish-public')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            onChange(filePath);
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Error uploading image');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-2">
            <span className="text-sm font-medium text-gray-700">{label}</span>

            <div
                onClick={() => fileInputRef.current?.click()}
                className={clsx(
                    "relative block w-full aspect-square md:aspect-video rounded-xl border-2 border-dashed border-gray-300 hover:border-primary/50 hover:bg-gray-50 transition-all cursor-pointer overflow-hidden group",
                    !value && "flex flex-col items-center justify-center p-8",
                    uploading && "opacity-50 pointer-events-none"
                )}
            >
                {value ? (
                    <>
                        <Image
                            src={value.startsWith('http') ? value : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${value}`}
                            alt="Uploaded"
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <span className="text-white text-sm font-medium">Change Image</span>
                        </div>
                    </>
                ) : (
                    <div className="text-center space-y-2">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-400 group-hover:text-primary transition-colors">
                            {uploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
                        </div>
                        <p className="text-sm text-gray-500 font-medium">Click to upload</p>
                        <p className="text-xs text-gray-400">SVG, PNG, JPG or GIF</p>
                    </div>
                )}

                <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleUpload}
                    ref={fileInputRef}
                />
            </div>

            {value && (
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onChange(""); }}
                    className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                >
                    <X size={12} /> Remove Image
                </button>
            )}
        </div>
    );
}

interface MultiImageUploadProps {
    values: string[];
    onChange: (urls: string[]) => void;
    label?: string;
    folder?: string;
}

export function MultiImageUpload({ values = [], onChange, label = "Gallery Images", folder = "products" }: MultiImageUploadProps) {
    const handleAdd = (url: string) => {
        onChange([...values, url]);
    };

    const handleRemove = (index: number) => {
        const newValues = [...values];
        newValues.splice(index, 1);
        onChange(newValues);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{label}</span>
                <span className="text-xs text-gray-500">{values.length} images</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {values.map((url, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                        <Image
                            src={url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${url}`}
                            alt={`Gallery ${idx}`}
                            fill
                            className="object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => handleRemove(idx)}
                            className="absolute top-2 right-2 p-1 bg-white/90 text-gray-600 rounded-full hover:text-red-600 hover:bg-white transition-colors shadow-sm"
                        >
                            <X size={14} />
                        </button>
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded-md text-[10px] text-white font-mono backdrop-blur-sm">
                            {idx === 0 ? "Hover" : `#${idx + 1}`}
                        </div>
                    </div>
                ))}

                {/* Upload Button */}
                <ImageUpload
                    onChange={handleAdd}
                    label=""
                    folder={folder}
                />
            </div>
            <p className="text-xs text-gray-500 italic">
                * The first image in this gallery will be used as the Hover/Child image.
            </p>
        </div>
    );
}
