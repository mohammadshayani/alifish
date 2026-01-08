import { useState } from "react";
import { X, Save } from "lucide-react";
import { Category } from "@/lib/types";
import Image from "next/image";

interface CategoryFormModalProps {
    category: Category | null;
    onClose: () => void;
    onSave: () => void;
}

export function CategoryFormModal({ category, onClose, onSave }: CategoryFormModalProps) {
    const [form, setForm] = useState({
        name: category?.name || "",
        slug: category?.slug || "",
        description: category?.description || "",
        image_url: category?.image_url || "",
        sort_order: category?.sort_order?.toString() || "0",
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const payload = {
                ...form,
                sort_order: parseInt(form.sort_order),
                ...(category && { id: category.id }),
            };

            await fetch("/api/admin/categories", {
                method: category ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            onSave();
        } catch (error) {
            console.error("Failed to save category:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0B1120] border border-white/10 rounded-xl">
                <div className="flex justify-between items-center p-6 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">{category ? "Edit Category" : "Add New Category"}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Category Name *</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                required
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Image URL (For hover preview)</label>
                            <input
                                type="text"
                                value={form.image_url}
                                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="categories/fish.jpg"
                            />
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

                        <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-2">Description</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary min-h-[100px]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Slug (Optional)</label>
                            <input
                                type="text"
                                value={form.slug}
                                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                placeholder="Auto-generated if empty"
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
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-white/10">
                        <button type="button" onClick={onClose} className="flex-1 btn btn-outline py-3 rounded-lg border border-white/10 hover:bg-white/5 text-white transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="flex-1 btn bg-primary hover:bg-primary/90 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
                            <Save size={16} />
                            {saving ? "Saving..." : "Save Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
