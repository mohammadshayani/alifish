"use client";

import { Save, Lock, Bell, Globe } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h2>
                <p className="text-gray-500 mt-1">Manage your store preferences and account settings.</p>
            </div>

            <div className="space-y-6">
                {/* Store Profile */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
                        <Globe className="text-primary" size={20} />
                        <h3 className="text-lg font-bold text-gray-900">Store Profile</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                            <input type="text" defaultValue="Ali Fish Market" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
                            <input type="email" defaultValue="support@alifish.com" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-primary/50" />
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
                        <Lock className="text-primary" size={20} />
                        <h3 className="text-lg font-bold text-gray-900">Security</h3>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-medium text-gray-900">Admin Password</h4>
                            <p className="text-sm text-gray-500">Change your master password for the admin panel.</p>
                        </div>
                        <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-sm font-medium transition-colors">
                            Change Password
                        </button>
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
                        <Bell className="text-primary" size={20} />
                        <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                    </div>
                    <div className="space-y-4">
                        <label className="flex items-center justify-between cursor-pointer">
                            <span className="text-gray-700">Email me when a new order comes in</span>
                            <div className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </div>
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                            <span className="text-gray-700">Email me on low stock alerts</span>
                            <div className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </div>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button className="btn bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-primary/25">
                        <Save size={20} />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
