"use client";

import { useState, useEffect } from "react";
import { Tag, ShoppingBag, Users, DollarSign, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import type { Order, Product } from "@/lib/types";

export default function AdminDashboardPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch basic stats
                const [ordersRes, productsRes] = await Promise.all([
                    fetch("/api/admin/orders"),
                    fetch("/api/admin/products")
                ]);

                const ordersData = await ordersRes.json();
                const productsData = await productsRes.json();

                setOrders(ordersData.orders || []);
                setProducts(productsData.products || []);
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const totalRevenue = orders.reduce((sum, o) => sum + (o.status === 'paid' || o.status === 'delivered' ? o.total : 0), 0);
    const activeOrders = orders.filter(o => o.status === "paid" || o.status === "processing").length;

    const stats = [
        {
            label: "Total Revenue",
            value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            change: "+12.5%",
            icon: DollarSign,
            color: "text-green-600",
            bg: "bg-green-50",
            border: "border-green-100"
        },
        {
            label: "Active Orders",
            value: activeOrders.toString(),
            change: "+8.2%",
            icon: ShoppingBag,
            color: "text-blue-600",
            bg: "bg-blue-50",
            border: "border-blue-100"
        },
        {
            label: "Total Products",
            value: products.length.toString(),
            change: "+2.4%",
            icon: Tag,
            color: "text-purple-600",
            bg: "bg-purple-50",
            border: "border-purple-100"
        },
        {
            label: "Total Customers",
            value: "1,248", // Placeholder
            change: "+18.2%",
            icon: Users,
            color: "text-orange-600",
            bg: "bg-orange-50",
            border: "border-orange-100"
        },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h2>
                    <p className="text-gray-500 mt-1">Welcome back, here's what's happening today.</p>
                </div>
                <div className="flex gap-3">
                    <select className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 cursor-pointer shadow-sm">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                        <option>This Year</option>
                    </select>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className={clsx(
                        "relative overflow-hidden rounded-2xl p-6 border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
                        "bg-white border-gray-100 group shadow-sm"
                    )}>
                        <div className="flex justify-between items-start mb-4">
                            <div className={clsx("p-3 rounded-xl", stat.bg, stat.color)}>
                                <stat.icon size={22} />
                            </div>
                            <span className={clsx("flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full", stat.bg, stat.color)}>
                                {stat.change} <ArrowUpRight size={12} />
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Table Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Orders</h3>
                    {loading ? (
                        <div className="text-center py-10 text-gray-400">Loading data...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs text-gray-500 uppercase border-b border-gray-100">
                                    <tr>
                                        <th className="pb-3 pl-2 font-semibold">Order ID</th>
                                        <th className="pb-3 font-semibold">Customer</th>
                                        <th className="pb-3 font-semibold">Status</th>
                                        <th className="pb-3 text-right pr-2 font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {orders.slice(0, 5).map((order) => (
                                        <tr key={order.id} className="group hover:bg-gray-50 transition-colors">
                                            <td className="py-4 pl-2 font-medium text-gray-900 group-hover:text-primary transition-colors">#{order.order_number}</td>
                                            <td className="py-4 text-gray-500">{order.email}</td>
                                            <td className="py-4">
                                                <span className={clsx(
                                                    "px-2.5 py-1 rounded-full text-xs font-semibold",
                                                    order.status === 'paid' ? "bg-green-50 text-green-700" :
                                                        order.status === 'processing' ? "bg-blue-50 text-blue-700" :
                                                            "bg-gray-100 text-gray-600"
                                                )}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="py-4 text-right pr-2 text-gray-900 font-mono font-medium">${order.total}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Popular Products</h3>
                    <div className="space-y-4">
                        {products.sort((a, b) => b.stock - a.stock).slice(0, 4).map(product => (
                            <div key={product.id} className="flex items-center gap-4 group cursor-pointer p-2 hover:bg-gray-50 rounded-xl transition-colors">
                                <div className="w-12 h-12 rounded-lg bg-gray-100 relative overflow-hidden border border-gray-200">
                                    {/* Placeholder */}
                                    {product.image_url && (
                                        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${product.image_url})` }} />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-medium text-gray-900 truncate group-hover:text-primary transition-colors">{product.name}</h4>
                                    <p className="text-xs text-gray-500">{product.stock} in stock</p>
                                </div>
                                <div className="text-sm font-medium text-gray-900">${product.price}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
