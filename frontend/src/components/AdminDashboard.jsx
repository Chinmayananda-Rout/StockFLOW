import React, { useEffect, useState } from 'react';
import { 
    Users, Clock, ShieldCheck, LogOut, LayoutDashboard, 
    Box, Menu, TrendingUp, Package, ShoppingCart, Truck, 
    BarChart3, AlertTriangle, Layers, ArrowUpRight, ArrowDownRight, Calendar, PackageX
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

// --- MODULAR IMPORTS ---
import SupplierManager from './SupplierManager'; 
import UserManager from './UserManager'; 
import InventoryManager from './InventoryManager';
import PurchaseManager from './PurchaseManager';
import SalesManager from './SalesManager';
import ReportsManager from './ReportsManager';

function AdminDashboard() {
    const { logout, user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard'); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // --- DATA STATES ---
    const [pendingUsers, setPendingUsers] = useState([]);
    const [dashboardData, setDashboardData] = useState(null); 
    const [days, setDays] = useState(30); 

    const fetchAllData = async () => {
        try {
            const [resPending, resStats] = await Promise.all([
                API.get('/users/pending'),
                API.get(`/reports/stats?days=${days}`) 
            ]);
            setPendingUsers(resPending.data);
            setDashboardData(resStats.data);
        } catch (err) {
            console.error("Fetch Error:", err);
            toast.error("Failed to sync dashboard data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, [activeTab, days]); 

    // --- VIEW 1: DASHBOARD (MASTER REPORT) ---
    const DashboardView = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Row 1: Top Bento Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={`₹${(dashboardData?.totalRevenue || 0).toLocaleString()}`} 
                    icon={<TrendingUp size={20}/>} 
                    color="bg-violet-600" 
                    text="white" 
                    trend="Lifetime" 
                />
                <StatCard 
                    title="Total Orders" 
                    value={dashboardData?.totalSalesCount || "0"} 
                    icon={<ShoppingCart size={20}/>} 
                    color="bg-white" 
                    trend="Sales Recorded" 
                />
                
                <StatCard 
                    title="Low Stock" 
                    value={dashboardData?.lowStockCount || "0"} 
                    icon={<AlertTriangle size={20}/>} 
                    color="bg-white" 
                    trend="Action Required" 
                    danger={dashboardData?.lowStockCount > 0} 
                    onClick={() => {
                        localStorage.setItem('inventoryFilter', 'low-stock');
                        setActiveTab('inventory');
                    }}
                />

                <StatCard 
                    title="Out of Stock" 
                    value={dashboardData?.outOfStockCount || "0"} 
                    icon={<PackageX size={20}/>} 
                    color="bg-white" 
                    trend="Critical Status" 
                    danger={dashboardData?.outOfStockCount > 0} 
                    onClick={() => {
                        localStorage.setItem('inventoryFilter', 'out-of-stock');
                        setActiveTab('inventory');
                    }}
                />
            </div>

            {/* Row 2: Net Movement (Comparative Analytics) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-white">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h4 className="font-black text-xl text-slate-800 tracking-tight">Net Movement</h4>
                            <p className="text-slate-400 text-sm font-medium">Inflow (Purchases) vs Outflow (Sales)</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden sm:flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-violet-600"></div> Inflow</div>
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Outflow</div>
                            </div>
                            <select 
                                value={days}
                                onChange={(e) => setDays(e.target.value)}
                                className="bg-slate-50 border border-slate-100 rounded-xl text-xs font-black p-2 outline-none text-slate-600 cursor-pointer hover:bg-slate-100 transition-all"
                            >
                                <option value={30}>Last 30 Days</option>
                                <option value={7}>Last 7 Days</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-end justify-between h-64 gap-2 sm:gap-4 px-2">
                        {dashboardData?.chartData?.length > 0 ? (
                            dashboardData.chartData.map((day, i) => {
                                const maxVal = Math.max(...dashboardData.chartData.map(d => Math.max(d.inflow, d.outflow)), 1);
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center group h-full justify-end">
                                        <div className="flex items-end gap-1 w-full h-full justify-center">
                                            <div 
                                                className="w-full max-w-[14px] rounded-t-lg bg-violet-600 transition-all duration-500 relative group/in hover:bg-violet-400"
                                                style={{ height: `${(day.inflow / maxVal) * 100}%`, minHeight: day.inflow > 0 ? '4px' : '0' }}
                                            >
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-black px-2 py-1 rounded-lg opacity-0 group-hover/in:opacity-100 whitespace-nowrap z-10 shadow-xl transition-opacity">
                                                    In: ₹{day.inflow.toLocaleString()}
                                                </div>
                                            </div>
                                            <div 
                                                className="w-full max-w-[14px] rounded-t-lg bg-emerald-500 transition-all duration-500 relative group/out hover:bg-emerald-400"
                                                style={{ height: `${(day.outflow / maxVal) * 100}%`, minHeight: day.outflow > 0 ? '4px' : '0' }}
                                            >
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-black px-2 py-1 rounded-lg opacity-0 group-hover/out:opacity-100 whitespace-nowrap z-10 shadow-xl transition-opacity">
                                                    Out: ₹{day.outflow.toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[7px] font-black text-slate-300 mt-3 group-hover:text-slate-500 transition-colors">
                                            {day.date.split('-').slice(1).join('/')}
                                        </span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                                <BarChart3 size={32} strokeWidth={1}/>
                                <p className="italic text-[10px] uppercase font-black tracking-[0.2em]">No transactional data for this period</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* System Logs */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="font-black text-lg text-slate-800 tracking-tight">System Logs</h4>
                        <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><Clock size={16}/></div>
                    </div>
                    <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[420px]">
                        {dashboardData?.recentLogs?.length > 0 ? (
                            dashboardData.recentLogs.map((log, i) => (
                                <div key={i} className="flex gap-4 items-start animate-in slide-in-from-right-4 duration-300">
                                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 shadow-lg ${
                                        log.logType === 'SALE' ? 'bg-emerald-500 shadow-emerald-200' : 'bg-amber-500 shadow-amber-200'
                                    }`} />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm font-black text-slate-800 truncate pr-2">
                                                {log.logType === 'SALE' ? `Sale: ${log.product?.name || 'Item'}` : `Procured: ${log.items?.length || 0} SKUs`}
                                            </p>
                                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${
                                                log.logType === 'SALE' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                {log.logType}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                                            {log.logType === 'SALE' ? `Sold ${log.quantitySold} units` : `Inventory Restock`} • <span className="text-slate-900 font-bold">₹{(log.totalPrice || log.totalAmount)?.toLocaleString()}</span>
                                        </p>
                                        <p className="text-[9px] text-slate-300 font-black mt-1.5 flex items-center gap-1 uppercase tracking-widest">
                                            <Calendar size={10}/> {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full py-10 opacity-40">
                                <Layers size={40} className="mb-2 text-slate-300"/>
                                <p className="text-slate-400 text-sm font-black uppercase tracking-widest">No Recent Activity</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Row 3: Inventory Overview & Performance Leaderboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                
                {/* LEFT BOX: High-Density Inventory Overview */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white h-fit">
                    <div className="flex justify-between items-center mb-8">
                        <h4 className="font-black text-xl text-slate-800 tracking-tight">Inventory Overview</h4>
                        <div className="flex gap-1 cursor-pointer">
                            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <OperationalDetail 
                            label="Orders Received" 
                            value={dashboardData?.totalSalesCount || "0"} 
                            trend="26%" 
                            up 
                            icon={<ShoppingCart size={16} className="text-blue-500" />}
                        />
                        <OperationalDetail 
                            label="Gross Revenue" 
                            value={`₹${((dashboardData?.totalRevenue || 0) / 1000).toFixed(1)}k`} 
                            trend="14%" 
                            up 
                            icon={<TrendingUp size={16} className="text-emerald-500" />}
                        />
                        <div className="cursor-pointer" onClick={() => { localStorage.setItem('inventoryFilter', 'out-of-stock'); setActiveTab('inventory'); }}>
                            <OperationalDetail 
                                label="Out of Stock" 
                                value={dashboardData?.outOfStockCount || "0"} 
                                trend="8%" 
                                down 
                                icon={<PackageX size={16} className="text-red-500" />}
                            />
                        </div>
                        <OperationalDetail 
                            label="Unique SKUs" 
                            value={dashboardData?.totalProducts || "0"} 
                            trend="4%" 
                            up 
                            icon={<Box size={16} className="text-amber-500" />}
                        />
                    </div>
                </div>

                {/* RIGHT BOX: Performance Leaderboard (UPDATED WITH 3 TIERS) */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="font-black text-lg text-slate-800 tracking-tight">Performance Leaderboard</h4>
                        <button 
                            onClick={() => setActiveTab('reports')} 
                            className="group flex items-center gap-2 text-xs font-black text-violet-600 hover:text-violet-700 transition-colors uppercase tracking-widest"
                        >
                            Full Audit Report <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"/>
                        </button>
                    </div>
                    
                    <div className="space-y-3">
                        {/* 1. TOP PRODUCT */}
                        <LeaderboardRow 
                            name={dashboardData?.topSellingProduct || "Checking Stocks..."} 
                            id="RANK-01-ELITE" 
                            date="Highest Sales Volume" 
                            qty="🥇 #1 Best Seller" 
                            price="MAX REVENUE" 
                            icon={<Box size={18}/>}
                            iconBg="bg-violet-50 text-violet-600"
                        />

                        {/* 2. TOP CUSTOMER */}
                        <LeaderboardRow 
                            name={dashboardData?.topCustomer?.name || "Chinmayananda Rout"} 
                            id="PREMIUM CLIENT" 
                            date="Highest Order Frequency" 
                            qty="💎 Top Customer" 
                            price={`₹${(dashboardData?.topCustomer?.totalSpent || 0).toLocaleString()}`} 
                            icon={<Users size={18}/>}
                            iconBg="bg-emerald-50 text-emerald-600"
                        />

                        {/* 3. TOP SUPPLIER */}
                        <LeaderboardRow 
                            name={dashboardData?.topSupplier?.name || "Global Tech Supplies"} 
                            id="KEY PARTNER" 
                            date="Reliable Procurement" 
                            qty="🚚 Primary Supplier" 
                            price={`₹${(dashboardData?.topSupplier?.totalProvided || 0).toLocaleString()}`} 
                            icon={<Truck size={18}/>}
                            iconBg="bg-amber-50 text-amber-600"
                        />

                        <div className="p-4 rounded-3xl bg-slate-50/50 border border-dashed border-slate-200 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                Dashboard connected to StockFlow Real-time Engine
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#FFF9F6] text-slate-900">
            {/* SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#1E293B] text-white transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-8 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="bg-amber-400 p-2 rounded-xl text-[#1E293B] shadow-lg shadow-amber-400/20"><ShieldCheck size={24} /></div>
                        <span className="text-xl font-black uppercase tracking-tighter">Stock<span className="text-amber-400">Flow</span></span>
                    </div>
                    <nav className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
                        <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20}/>} label="Dashboard" />
                        <NavItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users size={20}/>} label="Manage Users" badge={pendingUsers.length} />
                        <NavItem active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Box size={20}/>} label="Inventory" />
                        <NavItem active={activeTab === 'suppliers'} onClick={() => setActiveTab('suppliers')} icon={<Truck size={20}/>} label="Suppliers" />
                        <div className="pt-6 pb-2 px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Operations</div>
                        <NavItem active={activeTab === 'purchase'} onClick={() => setActiveTab('purchase')} icon={<Package size={20}/>} label="Purchase Orders" />
                        <NavItem active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} icon={<ShoppingCart size={20}/>} label="Sales Record" />
                        <NavItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={<BarChart3 size={20}/>} label="Detailed Reports" />
                    </nav>
                    <button onClick={logout} className="mt-8 flex items-center gap-4 px-4 py-4 rounded-2xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 font-bold transition-all"><LogOut size={20} /> Sign Out</button>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 lg:ml-72 flex flex-col min-w-0">
                <header className="px-8 py-6 flex items-center justify-between sticky top-0 bg-[#FFF9F6]/80 backdrop-blur-md z-40">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-3 bg-white rounded-2xl shadow-sm"><Menu size={20}/></button>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight capitalize">{activeTab.replace('-', ' ')}</h2>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-amber-400 flex items-center justify-center text-[#1E293B] font-black shadow-lg shadow-amber-200 cursor-pointer">{user?.name?.charAt(0)}</div>
                </header>

                <div className="px-8 pb-12">
                    {activeTab === 'dashboard' && <DashboardView />}
                    {activeTab === 'users' && <UserManager />}
                    {activeTab === 'inventory' && (
                        <InventoryManager setActiveTab={setActiveTab} user={user} /> 
                    )}
                    {activeTab === 'suppliers' && <SupplierManager />}
                    {activeTab === 'purchase' && <PurchaseManager />}
                    {activeTab === 'sales' && <SalesManager />}
                    {activeTab === 'reports' && <ReportsManager />}
                </div>
            </main>
        </div>
    );
}

// --- HELPER COMPONENTS ---

const LeaderboardRow = ({ name, id, date, qty, price, icon, iconBg }) => (
    <div className="flex items-center justify-between p-4 bg-[#FFF9F6] rounded-3xl group hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-slate-50">
        <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-inner ${iconBg}`}>
                {icon}
            </div>
            <div>
                <p className="font-bold text-sm text-slate-800">{name}</p>
                <p className="text-[10px] text-slate-400">{id} • {date}</p>
            </div>
        </div>
        <div className="text-right">
            <p className="font-black text-slate-900">{price}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{qty}</p>
        </div>
    </div>
);

const OperationalDetail = ({ label, value, trend, up, down, icon }) => (
    <div className="p-5 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-3 group hover:border-violet-100 transition-all">
        <div className="flex justify-between items-start">
            <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-white transition-colors">{icon}</div>
            <div className={`flex items-center gap-0.5 text-[10px] font-black ${up ? 'text-emerald-500' : down ? 'text-red-400' : 'text-slate-400'}`}>
                {trend} {up ? <ArrowUpRight size={10}/> : down ? <ArrowDownRight size={10}/> : null}
            </div>
        </div>
        <div>
            <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">{label}</p>
        </div>
    </div>
);

const NavItem = ({ active, onClick, icon, label, badge }) => (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl transition-all font-bold text-sm ${active ? 'bg-amber-400 text-[#1E293B] shadow-lg shadow-amber-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
        <div className="flex items-center gap-4">{icon} {label}</div>
        {badge > 0 && <span className={`px-2 py-0.5 rounded-lg text-[10px] ${active ? 'bg-[#1E293B] text-white' : 'bg-amber-400 text-[#1E293B]'}`}>{badge}</span>}
    </button>
);

const StatCard = ({ title, value, icon, color, text, trend, danger, onClick }) => (
    <div 
        onClick={onClick}
        className={`${color} ${onClick ? 'cursor-pointer hover:scale-[1.02] hover:shadow-lg' : ''} p-6 rounded-[2.5rem] shadow-sm border border-white flex items-center justify-between transition-all`}
    >
        <div className="space-y-1">
            <p className={`${text === 'white' ? 'text-white/60' : 'text-slate-400'} text-[10px] font-black uppercase tracking-widest`}>{title}</p>
            <h3 className={`text-3xl font-black ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{value}</h3>
            <p className={`text-[10px] font-bold ${danger ? 'text-red-500' : 'text-emerald-500'}`}>{trend}</p>
        </div>
        <div className={`${text === 'white' ? 'bg-white/10' : 'bg-[#FFF9F6]'} p-4 rounded-3xl ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{icon}</div>
    </div>
);

export default AdminDashboard;