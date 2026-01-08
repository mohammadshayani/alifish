"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, Eye, Truck, CheckCircle, Clock } from "lucide-react";
import clsx from "clsx";
import type { Order } from "@/lib/types";
import { ADMIN_URL } from "@/lib/config";

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch("/api/admin/orders");
                const data = await res.json();
                setOrders(data.orders || []);
            } catch (error) {
                console.error("Failed to fetch orders:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        try {
            await fetch("/api/admin/orders", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status: newStatus }),
            });
            setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus as any } : o));
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const filteredOrders = orders.filter(order =>
        order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return "text-blue-700 bg-blue-50 border-blue-200";
            case 'processing': return "text-yellow-700 bg-yellow-50 border-yellow-200";
            case 'shipped': return "text-purple-700 bg-purple-50 border-purple-200";
            case 'delivered': return "text-green-700 bg-green-50 border-green-200";
            case 'cancelled': return "text-red-700 bg-red-50 border-red-200";
            default: return "text-gray-600 bg-gray-100 border-gray-200";
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Orders</h2>
                    <p className="text-gray-500 mt-1">Track and manage customer orders.</p>
                </div>
                <div className="flex gap-2">
                    <button className="btn bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-gray-200 shadow-sm">
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Filters & Search - Light Theme */}
            <div className="bg-white border border-gray-200 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by order # or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/5 transition-all"
                    />
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all shadow-sm">
                        <Filter size={18} />
                        All Status
                    </button>
                </div>
            </div>

            {/* Orders Table - Light Theme */}
            {loading ? (
                <div className="text-center py-20 text-gray-400 animate-pulse">Loading orders...</div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left font-sans">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold tracking-wider border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-5">Order #</th>
                                <th className="px-6 py-5">Date</th>
                                <th className="px-6 py-5">Customer</th>
                                <th className="px-6 py-5">Total</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-600">
                            {filteredOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4 font-medium text-gray-900 group-hover:text-primary transition-colors">
                                        <Link href={`${ADMIN_URL}/orders/${order.id}`}>
                                            #{order.order_number}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-gray-900 font-medium">{order.shipping_address?.full_name || "Guest"}</span>
                                            <span className="text-xs text-gray-500">{order.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-gray-900 font-medium">${order.total.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                            onClick={(e) => e.stopPropagation()}
                                            className={clsx(
                                                "px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer focus:outline-none appearance-none pr-8 relative",
                                                getStatusColor(order.status)
                                            )}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="paid">Paid</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link
                                            href={`${ADMIN_URL}/orders/${order.id}`}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-gray-100 hover:bg-white border border-transparent hover:border-gray-200 text-gray-600 hover:text-gray-900 transition-all shadow-sm"
                                        >
                                            <Eye size={14} />
                                            Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredOrders.length === 0 && (
                        <div className="text-center py-20 text-gray-500">
                            No orders found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
