import React, { useState, useEffect, useMemo } from 'react';
import { 
    FileText, Download, TrendingUp, Wallet, Package, 
    Loader2, BarChart, PieChart as PieIcon, Activity, History
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { toast } from 'sonner';
import API from '../api/axios';

const ReportsManager = () => {
    const [rawData, setRawData] = useState({ sales: [], purchases: [], products: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isChartReady, setIsChartReady] = useState(false);

    // --- Pagination State ---
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8; 

    const COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];
    const HEALTH_COLORS = ['#10b981', '#f59e0b', '#ef4444']; 

    const fetchData = async () => {
        try {
            const [salesRes, purchaseRes, prodRes] = await Promise.all([
                API.get('/sales'),
                API.get('/purchases'),
                API.get('/products')
            ]);
            setRawData({ sales: salesRes.data, purchases: purchaseRes.data, products: prodRes.data });
        } catch (err) {
            toast.error("Failed to sync reporting data");
        } finally {
            setIsLoading(false);
            setTimeout(() => setIsChartReady(true), 200);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- Optimized Data Processing ---
    const transactions = useMemo(() => {
        return [
            ...rawData.sales.map(s => ({
                ...s, type: 'Sale', productName: s.product?.name || 'Unknown',
                category: s.product?.category || 'N/A', qty: s.quantitySold,
                unitVal: s.unitPrice, total: s.totalPrice, by: s.user?.name || 'Inventory Admin' 
            })),
            ...rawData.purchases.flatMap(p => p.items.map(item => ({
                ...p, _id: `${p._id}-${item.product?._id}`, type: 'Purchase',
                productName: item.product?.name || 'New Product', category: item.product?.category || 'Bulk',
                qty: item.quantity, unitVal: item.unitPrice, total: item.quantity * item.unitPrice,
                by: p.user?.name || 'Inventory Admin' 
            })))
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [rawData.sales, rawData.purchases]);

    const summary = useMemo(() => ({
        revenue: rawData.sales.reduce((acc, s) => acc + s.totalPrice, 0),
        cost: rawData.purchases.reduce((acc, p) => acc + p.totalAmount, 0),
        inventoryValue: rawData.products.reduce((acc, p) => acc + (p.quantity * (p.buyingPrice || 0)), 0)
    }), [rawData]);

    const categoryData = useMemo(() => {
        const catMap = rawData.products.reduce((acc, p) => {
            acc[p.category] = (acc[p.category] || 0) + (p.quantity * (p.buyingPrice || 0));
            return acc;
        }, {});
        return Object.keys(catMap).map(cat => ({ name: cat, value: catMap[cat] }));
    }, [rawData.products]);

    const healthData = useMemo(() => [
        { name: 'Healthy', value: rawData.products.filter(p => p.quantity > p.minStockLevel).length },
        { name: 'Low Stock', value: rawData.products.filter(p => p.quantity <= p.minStockLevel && p.quantity > 0).length },
        { name: 'Out of Stock', value: rawData.products.filter(p => p.quantity === 0).length }
    ], [rawData.products]);

    const trendData = useMemo(() => {
        const days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString('en-IN');
        }).reverse();

        return days.map(day => ({
            name: day,
            Sales: rawData.sales.filter(s => new Date(s.createdAt).toLocaleDateString('en-IN') === day).reduce((acc, s) => acc + s.totalPrice, 0),
            Purchases: rawData.purchases.filter(p => new Date(p.createdAt).toLocaleDateString('en-IN') === day).reduce((acc, p) => acc + p.totalAmount, 0)
        }));
    }, [rawData.sales, rawData.purchases]);

    // --- Pagination ---
    const totalPages = Math.ceil(transactions.length / itemsPerPage);
    const currentTransactions = transactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const exportCSV = () => {
        const headers = ["Date,Type,Product,Category,Qty,UnitValue,Total,ProcessedBy\n"];
        const rows = transactions.map(t => 
            `${new Date(t.createdAt).toLocaleDateString()},${t.type},${t.productName},${t.category},${t.qty},${t.unitVal},${t.total},${t.by}`
        ).join("\n");
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Inventory_Audit_${new Date().toLocaleDateString()}.csv`;
        a.click();
    };

    const downloadPDF = async () => {
        try {
            toast.info("Generating Report PDF...");
            const response = await API.get('/reports/download', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'StockFLOW_Report.pdf');
            document.body.appendChild(link);
            link.click();
        } catch (error) { toast.error("PDF generation failed"); }
    };

    if (isLoading) return <div className="flex justify-center p-20 text-violet-600"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            
            {/* ROW 1: CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard title="Net Revenue" value={`₹${summary.revenue.toLocaleString('en-IN')}`} icon={<TrendingUp />} color="bg-emerald-500" />
                <SummaryCard title="Procurement Cost" value={`₹${summary.cost.toLocaleString('en-IN')}`} icon={<Wallet />} color="bg-rose-500" />
                <SummaryCard title="Inventory Valuation" value={`₹${summary.inventoryValue.toLocaleString('en-IN')}`} icon={<Package />} color="bg-violet-600" />
            </div>

            {/* ROW 2: TREND CHART */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white h-[450px] min-h-[450px]">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl"><Activity size={20}/> Financial Trend</h3>
                    <div className="flex gap-4 text-[10px] font-black uppercase">
                        <div className="flex items-center gap-1 text-violet-600"><div className="w-2 h-2 rounded-full bg-violet-600"/> Sales</div>
                        <div className="flex items-center gap-1 text-slate-300"><div className="w-2 h-2 rounded-full bg-slate-200"/> Purchases</div>
                    </div>
                </div>
                {isChartReady && (
                    <ResponsiveContainer width="100%" height="80%" minWidth={0}>
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                            <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                            <Area isAnimationActive={false} type="monotone" dataKey="Sales" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                            <Area isAnimationActive={false} type="monotone" dataKey="Purchases" stroke="#e2e8f0" strokeWidth={3} fill="transparent" />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* ROW 3: PIE CHARTS & EXPORT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white h-[400px] min-h-[400px]">
                    <h3 className="font-black text-slate-800 mb-2 flex items-center gap-2"><BarChart size={18}/> Asset Distribution</h3>
                    {isChartReady && (
                        <ResponsiveContainer width="100%" height={300} minWidth={0}>
                            <PieChart>
                                <Pie isAnimationActive={false} data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 'bold'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white h-[400px] min-h-[400px]">
                    <h3 className="font-black text-slate-800 mb-2 flex items-center gap-2"><PieIcon size={18}/> Stock Health</h3>
                    {isChartReady && (
                        <ResponsiveContainer width="100%" height={300} minWidth={0}>
                            <PieChart>
                                <Pie isAnimationActive={false} data={healthData} outerRadius={80} dataKey="value">
                                    {healthData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={HEALTH_COLORS[index]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend wrapperStyle={{fontSize: '10px', fontWeight: 'bold'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white flex flex-col justify-center gap-4">
                    <h3 className="font-black text-slate-800 mb-2">Data Operations</h3>
                    <button onClick={exportCSV} className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all group">
                        <div className="flex items-center gap-3 text-slate-600 font-bold">
                            <FileText size={20} className="text-emerald-500" /> Transaction sheet
                        </div>
                        <Download size={18} className="text-slate-300" />
                    </button>
                    <button onClick={downloadPDF} className="w-full flex items-center justify-between p-5 bg-slate-900 hover:bg-slate-800 rounded-2xl transition-all group shadow-xl">
                        <div className="flex items-center gap-3 text-white font-bold">
                            <FileText size={20} className="text-amber-400" /> Full Audit PDF
                        </div>
                        <Download size={18} className="text-white/30" />
                    </button>
                </div>
            </div>

            {/* ROW 4: TABLE WITH PAGINATION */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-black text-slate-900">Complete Transaction Log</h3>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Audit trail for all stock movements</p>
                    </div>
                    <button onClick={fetchData} className="p-3 bg-slate-50 text-slate-300 hover:text-violet-600 rounded-2xl transition-all">
                        <History size={20} />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                            <tr>
                                <th className="px-8 py-5">Date</th>
                                <th className="px-4 py-5">Type</th>
                                <th className="px-4 py-5">Product Details</th>
                                <th className="px-4 py-5">Category</th>
                                <th className="px-4 py-5 text-center">Qty</th>
                                <th className="px-4 py-5 text-right">Total</th>
                                <th className="px-8 py-5 text-right">By User</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {currentTransactions.map((t, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-all group">
                                    <td className="px-8 py-6 text-xs font-bold text-slate-500">{new Date(t.createdAt).toLocaleDateString('en-IN')}</td>
                                    <td className="px-4 py-6">
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${t.type === 'Purchase' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>{t.type}</span>
                                    </td>
                                    <td className="px-4 py-6 font-bold text-slate-800 text-sm group-hover:text-violet-600 transition-colors">{t.productName}</td>
                                    <td className="px-4 py-6 text-[10px] font-black text-slate-400 uppercase tracking-tighter">{t.category}</td>
                                    <td className="px-4 py-6 text-center font-bold text-slate-600">{t.qty}</td>
                                    <td className="px-4 py-6 text-right font-black text-slate-900">₹{t.total.toLocaleString('en-IN')}</td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2 text-[10px] font-bold text-slate-500">
                                            {t.by} <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-black uppercase">{t.by.charAt(0)}</div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION UI */}
                <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Page {currentPage} of {totalPages || 1}
                    </p>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:border-violet-400 transition-colors"
                        >
                            Previous
                        </button>
                        <button 
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="px-4 py-2 text-[10px] font-black uppercase bg-slate-900 text-white rounded-xl disabled:opacity-30 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SummaryCard = ({ title, value, icon, color }) => (
    <div className={`${color} p-8 rounded-[2.5rem] shadow-xl flex items-center justify-between transition-transform hover:scale-[1.02]`}>
        <div className="space-y-1">
            <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">{title}</p>
            <h2 className="text-3xl font-black text-white">{value}</h2>
        </div>
        <div className="p-4 bg-white/20 rounded-3xl text-white shadow-inner">{icon}</div>
    </div>
);

export default ReportsManager;