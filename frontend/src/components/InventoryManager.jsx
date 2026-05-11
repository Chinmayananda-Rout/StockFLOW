import React, { useState, useEffect, useMemo } from 'react';
import { 
    Box, Plus, Search, Filter, Trash2, Edit3, 
    AlertTriangle, TrendingUp, PackageX, Loader2,
    ChevronRight, DollarSign, Layers, X, Package
} from 'lucide-react';
import { toast } from 'sonner';
import API from '../api/axios';

const InventoryManager = ({ setActiveTab, user }) => {
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // UI States
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    
    // ⭐ Alert State (Enhanced for Interactivity)
    const [activeAlertFilter, setActiveAlertFilter] = useState('none');

    const [formData, setFormData] = useState({
        name: '', sku: '', category: 'Electronics', quantity: 0,
        buyingPrice: 0, sellingPrice: 0, minStockLevel: 5,
        supplier: '', description: ''
    });

    const fetchData = async () => {
        try {
            setIsLoading(true); 
            const [prodRes, suppRes] = await Promise.all([
                API.get('/products'),
                API.get('/suppliers')
            ]);

            setProducts(prodRes.data);
            setSuppliers(suppRes.data);

            const savedFilter = localStorage.getItem('inventoryFilter');
            if (savedFilter) {
                setActiveAlertFilter(savedFilter); 
                localStorage.removeItem('inventoryFilter'); 
                if(savedFilter === 'low-stock') toast.info("Showing items needing attention");
                if(savedFilter === 'out-of-stock') toast.error("Showing out of stock items");
            }

        } catch (error) {
            toast.error("Failed to sync inventory data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { 
        fetchData(); 
    }, []);

    // NEW: Card Toggle Handler
    const toggleAlertFilter = (filterType) => {
        setActiveAlertFilter(prev => prev === filterType ? 'none' : filterType);
    };

    const handleAutoPurchase = () => {
        const itemsToProcure = products
            .filter(p => p.quantity <= p.minStockLevel)
            .map(p => ({
                product: p._id,
                name: p.name,
                quantity: p.minStockLevel > 0 ? p.minStockLevel * 2 : 10, 
                price: p.buyingPrice
            }));

        if (itemsToProcure.length === 0) {
            return toast.error("No items currently need restocking!");
        }

        localStorage.setItem('purchaseDraft', JSON.stringify(itemsToProcure));
        
        if (setActiveTab) {
            setActiveTab('purchase');
            toast.success(`Preparing Purchase Order for ${itemsToProcure.length} items`);
        } else {
            toast.error("Navigation error: setActiveTab not provided");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editItem) {
                await API.patch(`/products/${editItem._id}`, formData);
                toast.success("Product updated");
            } else {
                await API.post('/products', formData);
                toast.success("Product added to inventory");
            }
            setShowModal(false);
            resetForm();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Operation failed");
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/products/${deleteTarget._id}`);
            toast.success(`${deleteTarget.name} removed`);
            setDeleteTarget(null);
            fetchData();
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const resetForm = () => {
        setFormData({
            name: '', sku: '', category: 'Electronics', quantity: 0,
            buyingPrice: 0, sellingPrice: 0, minStockLevel: 5,
            supplier: '', description: ''
        });
        setEditItem(null);
    };

    const handleEdit = (product) => {
        setEditItem(product);
        setFormData({ ...product, supplier: product.supplier?._id || '' });
        setShowModal(true);
    };

    // ⭐ FILTER LOGIC
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
            
            let matchesAlert = true;
            if (activeAlertFilter === 'low-stock') {
                matchesAlert = p.quantity > 0 && p.quantity <= p.minStockLevel;
            } else if (activeAlertFilter === 'out-of-stock') {
                matchesAlert = p.quantity === 0;
            }

            return matchesSearch && matchesCat && matchesAlert;
        });
    }, [products, searchQuery, categoryFilter, activeAlertFilter]);

    const totalValue = products.reduce((acc, p) => acc + (p.quantity * p.buyingPrice), 0);
    const lowStockCount = products.filter(p => p.quantity > 0 && p.quantity <= p.minStockLevel).length;
    const outOfStockCount = products.filter(p => p.quantity === 0).length;

    if (isLoading) return <div className="flex justify-center p-20 text-violet-600"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            
            {/* Stats Bar (NOW INTERACTIVE) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <SummaryCard title="Total Products" value={products.length} icon={<Box size={20}/>} color="bg-white" />
                <SummaryCard title="Inventory Value" value={`₹${totalValue.toLocaleString('en-IN')}`} icon={<TrendingUp size={20}/>} color="bg-violet-600" text="white" />
                
                <div onClick={() => toggleAlertFilter('low-stock')} className="cursor-pointer">
                    <SummaryCard 
                        title="Low Stock" 
                        value={lowStockCount} 
                        icon={<AlertTriangle size={20}/>} 
                        color={activeAlertFilter === 'low-stock' ? 'bg-amber-500' : 'bg-white'} 
                        text={activeAlertFilter === 'low-stock' ? 'white' : 'slate'}
                        danger={lowStockCount > 0 && activeAlertFilter !== 'low-stock'} 
                    />
                </div>

                <div onClick={() => toggleAlertFilter('out-of-stock')} className="cursor-pointer">
                    <SummaryCard 
                        title="Out of Stock" 
                        value={outOfStockCount} 
                        icon={<PackageX size={20}/>} 
                        color={activeAlertFilter === 'out-of-stock' ? 'bg-red-500' : 'bg-white'} 
                        text={activeAlertFilter === 'out-of-stock' ? 'white' : 'slate'}
                        danger={outOfStockCount > 0 && activeAlertFilter !== 'out-of-stock'} 
                    />
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-[2rem] shadow-sm border border-white">
                <div className="flex flex-1 w-full gap-2 items-center bg-slate-50 px-4 py-2 rounded-2xl">
                    <Search size={18} className="text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search SKU or Product Name..." 
                        className="bg-transparent border-none outline-none text-sm w-full py-1"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    
                    {activeAlertFilter !== 'none' && (
                        <>
                            <button 
                                onClick={handleAutoPurchase}
                                className="bg-violet-600 text-white px-4 py-3 rounded-2xl font-bold flex items-center gap-2 text-xs shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all animate-in slide-in-from-right-4"
                            >
                                <Package size={16} /> Restock All
                            </button>
                            <button 
                                onClick={() => setActiveAlertFilter('none')} 
                                className="bg-red-50 text-red-500 px-4 py-3 rounded-2xl font-bold flex items-center gap-2 text-xs border border-red-100 hover:bg-red-100 transition-all animate-in zoom-in-95"
                            >
                                <X size={16} /> Reset
                            </button>
                        </>
                    )}

                    <select 
                        className="bg-slate-50 border-none rounded-2xl text-xs font-bold px-4 py-3 outline-none"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        {['Electronics', 'Furniture', 'Apparel', 'Other'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>

                    {user?.role !== 'staff' && (
                        <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 text-sm whitespace-nowrap shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all">
                            <Plus size={18} /> Add Product
                        </button>
                    )}
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            <tr>
                                <th className="px-8 py-5">Product Info</th>
                                <th className="px-4 py-5">Category</th>
                                <th className="px-4 py-5">Stock Level</th>
                                <th className="px-4 py-5">Price (Buy/Sell)</th>
                                <th className="px-4 py-5">Stock Value</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredProducts.map(product => {
                                const isOut = product.quantity === 0;
                                const isLow = product.quantity <= product.minStockLevel && !isOut;
                                const stockValue = product.quantity * product.buyingPrice;
                                
                                return (
                                    <tr key={product._id} className="group hover:bg-slate-50/50 transition-all">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${isOut ? 'bg-red-50 text-red-500' : isLow ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                                    {product.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 leading-none mb-1">{product.name}</p>
                                                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-tight">{product.sku}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-6">
                                            <span className="text-[10px] font-black uppercase px-2 py-1 bg-slate-100 text-slate-500 rounded-lg">{product.category}</span>
                                        </td>
                                        <td className="px-4 py-6">
                                            <div className="space-y-1.5">
                                                <div className="flex justify-between items-center text-[10px] font-bold">
                                                    <span className={isOut ? 'text-red-500' : isLow ? 'text-amber-500' : 'text-emerald-500'}>{isOut ? 'OUT' : isLow ? 'LOW' : 'OK'}</span>
                                                    <span className="text-slate-400">{product.quantity} Units</span>
                                                </div>
                                                <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full transition-all duration-1000 ${isOut ? 'bg-red-500 w-0' : isLow ? 'bg-amber-500 w-1/3' : 'bg-emerald-500 w-full'}`} 
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">B: ₹{product.buyingPrice}</span>
                                                <span className="text-xs font-black text-slate-800">S: ₹{product.sellingPrice}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-6">
                                            <p className="font-black text-violet-600 text-sm">₹{stockValue.toLocaleString('en-IN')}</p>
                                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Total Asset</p>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            {user?.role === 'staff' ? (
                                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest border border-slate-100 px-3 py-1.5 rounded-lg bg-slate-50/50">View Only</span>
                                            ) : (
                                                <div className="flex justify-end gap-1">
                                                    <button onClick={() => handleEdit(product)} className="p-2 text-slate-300 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-all">
                                                        <Edit3 size={18}/>
                                                    </button>
                                                    {user?.role === 'admin' && (
                                                        <button onClick={() => setDeleteTarget(product)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                                            <Trash2 size={18}/>
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODALS (Unchanged Logic) --- */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900">{editItem ? 'Edit Product' : 'Add New Product'}</h3>
                                <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mt-1">Inventory Management System</p>
                            </div>
                            <div className="p-3 bg-white rounded-2xl shadow-sm cursor-pointer" onClick={() => setShowModal(false)}><X className="text-slate-400" /></div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6">
                            <div className="col-span-2 md:col-span-1 space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Name</label>
                                <input required type="text" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 ring-violet-100 outline-none" 
                                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div className="col-span-2 md:col-span-1 space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SKU (Unique ID)</label>
                                <input required type="text" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 ring-violet-100 outline-none" 
                                    value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} />
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                                <select className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none"
                                    value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                                    {['Electronics', 'Furniture', 'Apparel', 'Other'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Supplier</label>
                                <select required className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none"
                                    value={formData.supplier} onChange={(e) => setFormData({...formData, supplier: e.target.value})}>
                                    <option value="">Select Supplier</option>
                                    {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                            </div>

                            <div className="grid grid-cols-3 col-span-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantity</label>
                                    <input type="number" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none" 
                                        value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buy Price (₹)</label>
                                    <input required type="number" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none" 
                                        value={formData.buyingPrice} onChange={(e) => setFormData({...formData, buyingPrice: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sell Price (₹)</label>
                                    <input required type="number" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none" 
                                        value={formData.sellingPrice} onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})} />
                                </div>
                            </div>

                            <div className="col-span-2 flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 text-slate-400 font-bold hover:text-slate-600">Cancel</button>
                                <button type="submit" className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all">
                                    {editItem ? 'Update Product' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE DIALOG */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setDeleteTarget(null)}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 border border-white relative animate-in zoom-in-95">
                        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><AlertTriangle size={40} /></div>
                        <h3 className="text-2xl font-black text-slate-900 text-center mb-2">Delete Product?</h3>
                        <p className="text-slate-500 text-sm text-center mb-8">Removing <span className="font-bold">{deleteTarget?.name}</span> is permanent.</p>
                        <div className="flex flex-col gap-3">
                            <button onClick={confirmDelete} className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 shadow-lg shadow-red-100 transition-all">Delete Forever</button>
                            <button onClick={() => setDeleteTarget(null)} className="w-full py-4 bg-slate-50 text-slate-500 rounded-2xl font-bold hover:bg-slate-100 transition-all">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const SummaryCard = ({ title, value, icon, color, text, danger }) => (
    <div className={`${color} p-6 rounded-[2.5rem] shadow-sm border border-white flex items-center justify-between transition-all hover:scale-[1.02]`}>
        <div>
            <p className={`${text === 'white' ? 'text-white/60' : 'text-slate-400'} text-[10px] font-black uppercase tracking-widest`}>{title}</p>
            <h3 className={`text-2xl font-black mt-1 ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{value}</h3>
            {danger && <p className="text-[9px] font-bold text-red-500 mt-1 uppercase tracking-tighter animate-pulse">Attention Needed</p>}
        </div>
        <div className={`${text === 'white' ? 'bg-white/10' : 'bg-slate-50'} p-4 rounded-3xl ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{icon}</div>
    </div>
);

export default InventoryManager;