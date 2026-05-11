import React, { useEffect, useState } from 'react';
import { 
    Users, ShieldCheck, LogOut, Box, Menu, 
    ShoppingCart, Package, BarChart3, LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// --- MODULAR IMPORTS ---
import InventoryManager from './InventoryManager';
import PurchaseManager from './PurchaseManager';
import SalesManager from './SalesManager';

function StaffDashboard() {
    const { logout, user } = useAuth();
    const [activeTab, setActiveTab] = useState('inventory'); // Starts on Lookup
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[#FFF9F6] text-slate-900">
            {/* STAFF SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#1E293B] text-white transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-8 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="bg-amber-400 p-2 rounded-xl text-[#1E293B] shadow-lg shadow-amber-400/20">
                            <Package size={24} />
                        </div>
                        <span className="text-xl font-black uppercase tracking-tighter">Stock<span className="text-amber-400">FLOW</span></span>
                    </div>

                    <nav className="flex-1 space-y-1">
                        <NavItem active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Box size={20}/>} label="Product Lookup" />
                        
                        <div className="pt-6 pb-2 px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Daily Operations</div>
                        <NavItem active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} icon={<ShoppingCart size={20}/>} label="New Sale / Record" />
                        <NavItem active={activeTab === 'purchase'} onClick={() => setActiveTab('purchase')} icon={<Package size={20}/>} label="Receive Stock" />
                    </nav>

                    <button onClick={logout} className="mt-8 flex items-center gap-4 px-4 py-4 rounded-2xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 font-bold transition-all">
                        <LogOut size={20} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 lg:ml-72 flex flex-col min-w-0">
                <header className="px-8 py-6 flex items-center justify-between sticky top-0 bg-[#FFF9F6]/80 backdrop-blur-md z-40">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-3 bg-white rounded-2xl shadow-sm"><Menu size={20}/></button>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight capitalize">{activeTab.replace('-', ' ')}</h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-black text-slate-900 leading-none">{user?.name}</p>
                            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-1">Staff Member</p>
                        </div>
                        <div className="h-12 w-12 rounded-2xl bg-slate-200 flex items-center justify-center text-slate-600 font-black shadow-inner">
                            {user?.name?.charAt(0)}
                        </div>
                    </div>
                </header>

                <div className="px-8 pb-12">
                    {activeTab === 'inventory' && <InventoryManager setActiveTab={setActiveTab} user={user} />}
                    {activeTab === 'purchase' && <PurchaseManager />}
                    {activeTab === 'sales' && <SalesManager />}
                </div>
            </main>
        </div>
    );
}

const NavItem = ({ active, onClick, icon, label }) => (
    <button onClick={onClick} className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-bold text-sm ${active ? 'bg-amber-400 text-[#1E293B] shadow-lg shadow-amber-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
        {icon} {label}
    </button>
);

export default StaffDashboard;