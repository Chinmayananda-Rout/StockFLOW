import React, { useState, useEffect } from 'react';
import { 
    Package, Plus, Search, Truck, Clock, CheckCircle, 
    Trash2, Loader2, X, ShoppingBag, Calendar, ArrowRight,
    TrendingUp, Hash, IndianRupee, Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import API from '../api/axios';

const PurchaseManager = () => {
    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSupplier, setSelectedSupplier] = useState('');
    
    const [orderItems, setOrderItems] = useState([{ 
        product: '', quantity: 1, unitPrice: 0, isNew: false, name: '', sku: '' 
    }]);

    const fetchData = async () => {
        try {
            const [purRes, suppRes, prodRes] = await Promise.all([
                API.get('/purchases'),
                API.get('/suppliers'),
                API.get('/products')
            ]);
            setPurchases(purRes.data);
            setSuppliers(suppRes.data);
            setProducts(prodRes.data);
        } catch (error) {
            toast.error("Error syncing purchase data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // ⭐ AUTO-RESTOCK DRAFT LISTENER
    useEffect(() => {
        const draftData = localStorage.getItem('purchaseDraft');
        
        if (draftData && products.length > 0) {
            try {
                const items = JSON.parse(draftData);
                
                const formattedItems = items.map(item => ({
                    product: item.product,
                    quantity: item.quantity,
                    unitPrice: item.price,
                    isNew: false,
                    name: item.name,
                    sku: ''
                }));

                setOrderItems(formattedItems);
                setShowModal(true); 
                localStorage.removeItem('purchaseDraft');
                toast.success(`Successfully imported ${formattedItems.length} items from stock alerts`);
            } catch (err) {
                console.error("Draft parsing failed:", err);
            }
        }
    }, [products]); 

    const pendingOrders = purchases.filter(p => p.status === 'Pending').length;
    const totalSpent = purchases.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const currentOrderTotal = orderItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);

    const addRow = () => setOrderItems([...orderItems, { 
        product: '', quantity: 1, unitPrice: 0, isNew: false, name: '', sku: '' 
    }]);
    
    const removeRow = (index) => {
        if (orderItems.length > 1) {
            const updated = orderItems.filter((_, i) => i !== index);
            setOrderItems(updated);
        }
    };

    const updateItem = (index, field, value) => {
        const updated = [...orderItems];
        updated[index][field] = value;
        if (field === 'product') {
            const selectedProd = products.find(p => p._id === value);
            if (selectedProd) updated[index].unitPrice = selectedProd.buyingPrice;
        }
        setOrderItems(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedSupplier) return toast.error("Select a supplier");
        const invalidItem = orderItems.find(item => item.isNew && (!item.name || !item.sku));
        if (invalidItem) return toast.error("New products require Name and SKU");

        try {
            await API.post('/purchases', {
                supplierId: selectedSupplier,
                items: orderItems,
                totalAmount: currentOrderTotal
            });
            toast.success("Purchase Order Created");
            setShowModal(false);
            resetForm();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Order creation failed");
        }
    };

    const updateStatus = async (id, currentStatus) => {
        if (currentStatus === 'Delivered') return;
        try {
            await API.patch(`/purchases/${id}`, { status: 'Delivered' });
            toast.success("Order Delivered & Stock Updated!");
            fetchData();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const resetForm = () => {
        setSelectedSupplier('');
        setOrderItems([{ product: '', quantity: 1, unitPrice: 0, isNew: false, name: '', sku: '' }]);
    };

    if (isLoading) return <div className="flex justify-center p-20 text-violet-600"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard title="Pending Orders" value={pendingOrders} icon={<Clock size={20}/>} color="bg-white" />
                <SummaryCard title="Total Procurement" value={`₹${totalSpent.toLocaleString('en-IN')}`} icon={<TrendingUp size={20}/>} color="bg-slate-900" text="white" />
                <SummaryCard title="Active Suppliers" value={suppliers.length} icon={<Truck size={20}/>} color="bg-white" />
            </div>

            {/* Action Bar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-[2rem] shadow-sm border border-white">
                <div className="flex flex-1 w-full gap-2 items-center bg-slate-50 px-4 py-2 rounded-2xl">
                    <Search size={18} className="text-slate-400" />
                    <input type="text" placeholder="Search orders..." className="bg-transparent border-none outline-none text-sm w-full py-1" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-violet-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 text-sm hover:bg-violet-700 transition-all shadow-lg shadow-violet-100">
                    <Plus size={18} /> New Purchase Order
                </button>
            </div>

            {/* Table Area */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            <tr>
                                <th className="px-8 py-5">Order ID / Date</th>
                                <th className="px-4 py-5">Supplier</th>
                                <th className="px-4 py-5">Items</th>
                                <th className="px-4 py-5">Total Amount</th>
                                <th className="px-4 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {purchases.map(order => (
                                <tr key={order._id} className="group hover:bg-slate-50/50 transition-all">
                                    <td className="px-8 py-6">
                                        <p className="font-mono text-xs font-bold text-slate-400">#{order._id.slice(-6).toUpperCase()}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                                    </td>
                                    <td className="px-4 py-6 font-bold text-slate-800">{order.supplier?.name || "Unknown"}</td>
                                    <td className="px-4 py-6">
                                        <span className="bg-violet-50 text-violet-600 px-3 py-1 rounded-lg text-[10px] font-black">{order.items.length} PRODUCTS</span>
                                    </td>
                                    <td className="px-4 py-6 font-black text-slate-900">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                                    <td className="px-4 py-6">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-500 animate-pulse'}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        {order.status === 'Pending' ? (
                                            <button onClick={() => updateStatus(order._id, order.status)} className="text-[10px] font-black uppercase text-violet-600 hover:bg-violet-50 px-4 py-2 rounded-xl border border-violet-100 transition-all">Mark Delivered</button>
                                        ) : (
                                            <CheckCircle size={18} className="text-emerald-500 ml-auto" />
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-4xl shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900">Create Purchase Order</h3>
                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Multi-Item Procurement System</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-3 bg-white rounded-2xl shadow-sm hover:bg-red-50 hover:text-red-500 transition-all"><X size={20}/></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8">
                            <div className="mb-8 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col md:flex-row gap-6 items-center">
                                <div className="flex-1 space-y-2 w-full">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Supplier</label>
                                    <select required value={selectedSupplier} onChange={(e) => setSelectedSupplier(e.target.value)} className="w-full bg-white border-none rounded-2xl p-4 text-sm outline-none shadow-sm font-bold">
                                        <option value="">Choose a Supplier...</option>
                                        {suppliers.map(s => <option key={s._id} value={s._id}>{s.name} ({s.category})</option>)}
                                    </select>
                                </div>
                                <div className="bg-violet-600 text-white p-6 rounded-[2rem] text-right min-w-[200px] shadow-lg shadow-violet-100">
                                    <p className="text-[10px] font-bold uppercase opacity-60">Order Total</p>
                                    <p className="text-3xl font-black">₹{currentOrderTotal.toLocaleString('en-IN')}</p>
                                </div>
                            </div>

                            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Order Items</label>
                                {orderItems.map((item, index) => (
                                    <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-slate-50/50 p-4 rounded-3xl border border-dashed border-slate-200 animate-in slide-in-from-left-4 duration-300">
                                        
                                        <div className="flex-[4] space-y-1 w-full">
                                            <div className="flex justify-between items-center mb-1">
                                                <p className="text-[9px] font-black text-slate-400 uppercase">Product Info</p>
                                                <button 
                                                    type="button" 
                                                    onClick={() => updateItem(index, 'isNew', !item.isNew)}
                                                    className="text-[9px] font-bold text-violet-600 hover:underline flex items-center gap-1"
                                                >
                                                    <Sparkles size={10}/> {item.isNew ? "Select Existing" : "Create New Item"}
                                                </button>
                                            </div>
                                            
                                            {item.isNew ? (
                                                <div className="flex gap-2 animate-in zoom-in-95">
                                                    <input required placeholder="Product Name" className="w-full bg-white border-none rounded-xl p-3 text-sm outline-none shadow-sm font-bold" value={item.name} onChange={(e) => updateItem(index, 'name', e.target.value)} />
                                                    <input required placeholder="SKU" className="w-1/3 bg-white border-none rounded-xl p-3 text-sm outline-none shadow-sm font-mono" value={item.sku} onChange={(e) => updateItem(index, 'sku', e.target.value)} />
                                                </div>
                                            ) : (
                                                <select required value={item.product} onChange={(e) => updateItem(index, 'product', e.target.value)} className="w-full bg-white border-none rounded-xl p-3 text-sm outline-none shadow-sm font-bold">
                                                    <option value="">Select Existing Product...</option>
                                                    {products.map(p => <option key={p._id} value={p._id}>{p.name} (Stock: {p.quantity})</option>)}
                                                </select>
                                            )}
                                        </div>

                                        <div className="flex-1 space-y-1 w-full">
                                            <p className="text-[9px] font-black text-slate-400 uppercase">Qty</p>
                                            <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))} className="w-full bg-white border-none rounded-xl p-3 text-sm outline-none shadow-sm font-bold" />
                                        </div>
                                        <div className="flex-1 space-y-1 w-full">
                                            <p className="text-[9px] font-black text-slate-400 uppercase">Unit Price (₹)</p>
                                            <input type="number" value={item.unitPrice} onChange={(e) => updateItem(index, 'unitPrice', parseInt(e.target.value))} className="w-full bg-white border-none rounded-xl p-3 text-sm outline-none shadow-sm font-bold" />
                                        </div>
                                        <button type="button" onClick={() => removeRow(index)} className="p-3 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={20}/></button>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center mt-8">
                                <button type="button" onClick={addRow} className="flex items-center gap-2 text-violet-600 font-black text-xs uppercase bg-violet-50 px-6 py-3 rounded-2xl hover:bg-violet-100 transition-all">
                                    <Plus size={16}/> Add Product Row
                                </button>
                                <div className="flex gap-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 text-slate-400 font-bold">Cancel</button>
                                    <button type="submit" className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all">Generate Order</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const SummaryCard = ({ title, value, icon, color, text }) => (
    <div className={`${color} p-6 rounded-[2.5rem] shadow-sm border border-white flex items-center justify-between transition-all hover:scale-[1.02]`}>
        <div>
            <p className={`${text === 'white' ? 'text-white/60' : 'text-slate-400'} text-[10px] font-black uppercase tracking-widest`}>{title}</p>
            <h3 className={`text-2xl font-black mt-1 ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{value}</h3>
        </div>
        <div className={`${text === 'white' ? 'bg-white/10' : 'bg-slate-50'} p-4 rounded-3xl ${text === 'white' ? 'text-white' : 'text-slate-900'}`}>{icon}</div>
    </div>
);

export default PurchaseManager;