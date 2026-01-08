"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Package, User, CreditCard, Clock, Truck, MapPin } from "lucide-react";
import clsx from "clsx";
import type { Order, OrderItem } from "@/lib/types";
import { ADMIN_URL } from "@/lib/config";

export default function OrderDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await fetch(`/api/admin/orders?id=${id}`);
                const data = await res.json();
                if (data.order) {
                    setOrder(data.order);
                } else {
                    alert("Order not found");
                    router.push(`${ADMIN_URL}/orders`);
                }
            } catch (error) {
                console.error("Failed to fetch order:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchOrder();
    }, [id, router]);

    const handleUpdateStatus = async (newStatus: string) => {
        if (!order) return;

        try {
            await fetch("/api/admin/orders", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: order.id, status: newStatus }),
            });
            setOrder({ ...order, status: newStatus as any });
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    if (loading) {
        return <div className="text-center py-20 text-gray-500 animate-pulse">Loading order details...</div>;
    }

    if (!order) return null;

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-20 z-30 bg-white/80 backdrop-blur-md py-4 -mx-8 px-8 border-b border-gray-200">
                <div className="flex items-center gap-4">
                    <Link
                        href={`${ADMIN_URL}/orders`}
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Order #{order.order_number}</h1>
                            <span className={clsx(
                                "px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wide",
                                order.status === 'paid' ? "bg-blue-50 text-blue-700 border-blue-200" :
                                    order.status === 'delivered' ? "bg-green-50 text-green-700 border-green-200" :
                                        "bg-gray-100 text-gray-600 border-gray-200"
                            )}>
                                {order.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Placed on {new Date(order.created_at).toLocaleString()}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <select
                        value={order.status}
                        onChange={(e) => handleUpdateStatus(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm font-medium cursor-pointer shadow-sm"
                    >
                        <option value="pending">Mark as Pending</option>
                        <option value="paid">Mark as Paid</option>
                        <option value="processing">Mark as Processing</option>
                        <option value="shipped">Mark as Shipped</option>
                        <option value="delivered">Mark as Delivered</option>
                        <option value="cancelled">Mark as Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Line Items */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Package size={20} className="text-primary" />
                                Order Items
                            </h3>
                            <span className="text-sm text-gray-500">{order.items?.length || 0} items</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4">Product</th>
                                        <th className="px-6 py-4 text-center">Qty</th>
                                        <th className="px-6 py-4 text-right">Price</th>
                                        <th className="px-6 py-4 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-gray-600">
                                    {order.items?.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">{item.product_name}</div>
                                                <div className="text-xs text-gray-500">ID: {item.product_id?.substring(0, 8)}...</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">{item.quantity}</td>
                                            <td className="px-6 py-4 text-right">${item.unit_price}</td>
                                            <td className="px-6 py-4 text-right font-medium text-gray-900">${item.total_price}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50/50 text-gray-900 font-medium">
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-right text-gray-500">Subtotal</td>
                                        <td className="px-6 py-4 text-right">${order.subtotal?.toFixed(2) || order.total.toFixed(2)}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-right text-gray-500">Shipping</td>
                                        <td className="px-6 py-4 text-right">+ ${order.shipping_cost?.toFixed(2) || "0.00"}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-right text-gray-500">Tax</td>
                                        <td className="px-6 py-4 text-right">+ ${order.tax?.toFixed(2) || "0.00"}</td>
                                    </tr>
                                    <tr className="border-t border-gray-200 text-lg bg-gray-50">
                                        <td colSpan={3} className="px-6 py-6 text-right font-bold">Total</td>
                                        <td className="px-6 py-6 text-right font-bold text-primary">${order.total.toFixed(2)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Shipping Address */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Truck size={20} className="text-blue-600" />
                                Shipping Address
                            </h3>
                            {order.shipping_address ? (
                                <div className="text-sm text-gray-600 leading-relaxed">
                                    <p className="font-bold text-gray-900 mb-2">{order.shipping_address.full_name}</p>
                                    <p>{order.shipping_address.address_line1}</p>
                                    {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                                    <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip_code}</p>
                                    <p>{order.shipping_address.country}</p>
                                    <p className="mt-2 text-gray-500">{order.shipping_address.phone}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 italic">No shipping address provided.</p>
                            )}
                        </div>

                        {/* Billing Address / Customer */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <User size={20} className="text-purple-600" />
                                Customer Details
                            </h3>
                            <div className="text-sm text-gray-600 leading-relaxed">
                                <p className="font-bold text-gray-900 mb-2">{order.shipping_address?.full_name || "Guest"}</p>
                                <p className="flex items-center gap-2">
                                    <span className="text-gray-500">Email:</span>
                                    <a href={`mailto:${order.email}`} className="text-primary hover:underline">{order.email}</a>
                                </p>
                                <p className="flex items-center gap-2 mt-2">
                                    <span className="text-gray-500">User ID:</span>
                                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded border border-gray-200">{order.user_id ? order.user_id.substring(0, 8) + "..." : "Guest Checkout"}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline & Notes */}
                <div className="space-y-8">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <Clock size={20} className="text-orange-600" />
                            Order Timeline
                        </h3>

                        <div className="relative border-l border-gray-200 ml-3 space-y-8 py-2">
                            <div className="relative pl-6">
                                <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm ring-4 ring-white"></div>
                                <h4 className="text-sm font-bold text-gray-900">Order Placed</h4>
                                <p className="text-xs text-gray-500 mt-1">{new Date(order.created_at).toLocaleString()}</p>
                            </div>

                            {order.status === 'paid' || order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered' ? (
                                <div className="relative pl-6">
                                    <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white"></div>
                                    <h4 className="text-sm font-bold text-gray-900">Payment Confirmed</h4>
                                    <p className="text-xs text-gray-500 mt-1">Via Stripe</p>
                                </div>
                            ) : null}

                            {order.shipped_at ? (
                                <div className="relative pl-6">
                                    <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-white"></div>
                                    <h4 className="text-sm font-bold text-gray-900">Shipped</h4>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(order.shipped_at).toLocaleString()}</p>
                                </div>
                            ) : null}

                            {order.delivered_at ? (
                                <div className="relative pl-6">
                                    <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-green-400 ring-4 ring-white"></div>
                                    <h4 className="text-sm font-bold text-gray-900">Delivered</h4>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(order.delivered_at).toLocaleString()}</p>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900">Admin Notes</h3>
                        <textarea
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-900 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 min-h-[120px] resize-none placeholder:text-gray-400"
                            placeholder="Add private notes for this order..."
                            defaultValue={order.notes || ""}
                            onBlur={(e) => {
                                // Save notes on blur
                                fetch("/api/admin/orders", {
                                    method: "PUT",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id: order.id, notes: e.target.value }),
                                });
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
