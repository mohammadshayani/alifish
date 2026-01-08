"use client";

import { Search, Mail, Phone, MapPin, MoreHorizontal } from "lucide-react";

export default function CustomersPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Customers</h2>
                    <p className="text-gray-500 mt-1">View and manage your customer base.</p>
                </div>
            </div>

            <div className="bg-white border border-gray-200 p-4 rounded-2xl flex items-center shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search customers by name, email, or phone..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50 focus:bg-white transition-all"
                    />
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left font-sans">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold tracking-wider border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-5">Customer</th>
                            <th className="px-6 py-5">Contact</th>
                            <th className="px-6 py-5">Location</th>
                            <th className="px-6 py-5">Orders</th>
                            <th className="px-6 py-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-600">
                        {/* Mock Rows */}
                        {[1, 2, 3].map((i) => (
                            <tr key={i} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-primary/20 flex items-center justify-center text-primary font-bold">
                                            JD
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900">John Doe</div>
                                            <div className="text-xs text-gray-500">Member since 2024</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col gap-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Mail size={12} className="text-gray-400" />
                                            john@example.com
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Phone size={12} className="text-gray-400" />
                                            +1 234 567 890
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin size={14} className="text-gray-400" />
                                        New York, USA
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                        5 Orders
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                                        <MoreHorizontal size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
