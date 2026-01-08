import { useState } from "react";
import { X, Save, Image as ImageIcon } from "lucide-react";
import { HeroSlide } from "@/lib/types";
import Image from "next/image";

interface HeroFormModalProps {
    slide: HeroSlide | null;
    onClose: () => void;
    onSave: () => void;
}

export function HeroFormModal({ slide, onClose, onSave }: HeroFormModalProps) {
    const [form, setForm] = useState({
        title_line_1: slide?.title_line_1 || "",
        title_line_2: slide?.title_line_2 || "",
        subtitle: slide?.subtitle || "",
        description: slide?.description || "",
        image_url: slide?.image_url || "",
        button_text: slide?.button_text || "Shop Now",
        button_link: slide?.button_link || "/products",
        floating_tag_text: slide?.floating_tag_text || "",
        floating_tag_subtext: slide?.floating_tag_subtext || "",
        theme_color: slide?.theme_color || "#E05F36",
        sort_order: slide?.sort_order?.toString() || "0",
        is_active: slide?.is_active ?? true,
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const payload = {
                ...form,
                sort_order: parseInt(form.sort_order),
                ...(slide && { id: slide.id }),
            };

            await fetch("/api/admin/hero", {
                method: slide ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            onSave();
        } catch (error) {
            console.error("Failed to save slide:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0B1120] border border-white/10 rounded-xl">
                <div className="flex justify-between items-center p-6 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">{slide ? "Edit Slide" : "Add New Slide"}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Image URL * (Supabase Storage path or External URL)</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={form.image_url}
                                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    placeholder="e.g. hero/slide1.jpg or https://..."
                                    required
                                />
                            </div>
                            {form.image_url && (form.image_url.startsWith('http') || form.image_url.startsWith('/')) && (
                                <div className="mt-2 relative h-40 w-full rounded-lg overflow-hidden border border-white/10">
                                    <Image
                                        src={form.image_url.startsWith('http') ? form.image_url : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${form.image_url}`}
                                        alt="Preview"
                                        fill
                                        className="object-cover"
                                        unoptimized={form.image_url.startsWith('http')}
                                    />
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Title Line 1 *</label>
                            <input
                                type="text"
                                value={form.title_line_1}
                                onChange={(e) => setForm({ ...form, title_line_1: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="e.g. Deep"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Title Line 2</label>
                            <input
                                type="text"
                                value={form.title_line_2}
                                onChange={(e) => setForm({ ...form, title_line_2: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="e.g. Blue"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Subtitle (Italic/Colored)</label>
                            <input
                                type="text"
                                value={form.subtitle}
                                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="e.g. Luxury"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Theme Color</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={form.theme_color}
                                    onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                                    className="h-10 w-10 rounded border-none bg-transparent cursor-pointer"
                                />
                                <input
                                    type="text"
                                    value={form.theme_color}
                                    onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                                    className="flex-1 bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Description</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary min-h-[80px]"
                                placeholder="Brief description text..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Button Text</label>
                            <input
                                type="text"
                                value={form.button_text}
                                onChange={(e) => setForm({ ...form, button_text: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Button Link</label>
                            <input
                                type="text"
                                value={form.button_link}
                                onChange={(e) => setForm({ ...form, button_link: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Floating Tag Text</label>
                            <input
                                type="text"
                                value={form.floating_tag_text}
                                onChange={(e) => setForm({ ...form, floating_tag_text: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder='e.g. "Freshness Redefined"'
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Floating Tag Subtext</label>
                            <input
                                type="text"
                                value={form.floating_tag_subtext}
                                onChange={(e) => setForm({ ...form, floating_tag_subtext: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="e.g. Live Catch Updates"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Sort Order</label>
                            <input
                                type="number"
                                value={form.sort_order}
                                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="flex items-end pb-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-primary focus:ring-primary"
                                />
                                <span className="text-sm text-gray-300">Active Slide</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-white/10">
                        <button type="button" onClick={onClose} className="flex-1 btn btn-outline py-3 rounded-lg border border-white/10 hover:bg-white/5 text-white transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="flex-1 btn bg-primary hover:bg-primary/90 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
                            <Save size={16} />
                            {saving ? "Saving..." : "Save Slide"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
