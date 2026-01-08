"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    Users,
    Settings,
    Layers,
    Tag,
    Image as ImageIcon,
    ChevronLeft
} from "lucide-react";
import clsx from "clsx";
import { ADMIN_URL } from "@/lib/config";

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: `${ADMIN_URL}` },
    { icon: Package, label: "Products", href: `${ADMIN_URL}/products` },
    { icon: ShoppingBag, label: "Orders", href: `${ADMIN_URL}/orders` },
    { icon: Layers, label: "Collections", href: `${ADMIN_URL}/collections` },
    { icon: Tag, label: "Categories", href: `${ADMIN_URL}/categories` },
    { icon: ImageIcon, label: "Hero Slides", href: `${ADMIN_URL}/hero` },
    { icon: Users, label: "Customers", href: `${ADMIN_URL}/customers` },
    { icon: Settings, label: "Settings", href: `${ADMIN_URL}/settings` },
];

export function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-72 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-200 shadow-sm z-50">
            {/* Logo Section */}
            <div className="p-8 border-b border-gray-100">
                <Link href="/" className="block">
                    <h1 className="text-2xl font-bold font-display tracking-wide text-gray-900">
                        Ocean<span className="text-primary">Admin</span>
                    </h1>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest opacity-80">Control Panel</p>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                {menuItems.map((item) => {
                    // Exact match for dashboard (root), startsWith for others
                    const isActive = item.href === ADMIN_URL
                        ? pathname === item.href
                        : pathname?.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                                isActive
                                    ? "bg-primary text-white shadow-lg shadow-primary/25 font-medium"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                            )}
                        >
                            <item.icon size={20} className={clsx("transition-transform duration-300", isActive ? "scale-110" : "group-hover:scale-110")} />
                            <span className="relative z-10">{item.label}</span>
                            {isActive && (
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Section */}
            <div className="p-4 border-t border-gray-100 space-y-2">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                    <ChevronLeft size={18} />
                    <span>Back to Store</span>
                </Link>
                <div className="px-4 py-3 flex items-center gap-3 text-xs text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    System Operational
                </div>
            </div>
        </aside>
    );
}
