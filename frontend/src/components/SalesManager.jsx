import React, { useState, useEffect } from 'react';
import { 
    ShoppingCart, User, Hash, IndianRupee, Plus, Trash2, 
    Loader2, History, Clock, CheckCircle2, TrendingUp, 
    Package, Star, CreditCard, ReceiptIndianRupee
} from 'lucide-react';
import { toast } from 'sonner';
import API from '../api/axios';

const SalesManager = () => {
    const [products, setProducts] = useState([]);
    const [salesHistory, setSalesHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Multi-Item Form State
    const [customerName, setCustomerName] = useState('');
    const [basket, setBasket] = useState([{ productId: '', quantitySold: 1, sellingPrice: 0, stock: 0 }]);

    const fetchData = async () => {
        try {
            const [prodRes, salesRes] = await Promise.all([
                API.get('/products'),
                API.get('/sales')
            ]);
            setProducts(prodRes.data);
            setSalesHistory(salesRes.data);
        } catch (error) {
            toast.error("Failed to sync data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- ANALYTICS CALCULATIONS ---
    const totalRevenue = salesHistory.reduce((acc, sale) => acc + (sale.totalPrice || 0), 0);
    
    // Find Star Product (Most Sold)
    const productSalesMap = salesHistory.reduce((acc, sale) => {
        const name = sale.product?.name || 'Unknown';
        acc[name] = (acc[name] || 0) + sale.quantitySold;
        return acc;
    }, {});
    const starProductName = Object.keys(productSalesMap).reduce((a, b) => productSalesMap[a] > productSalesMap[b] ? a : b, 'None');

    // --- BASKET HANDLERS ---
    const addBasketRow = () => setBasket([...basket, { productId: '', quantitySold: 1, sellingPrice: 0, stock: 0 }]);
    
    const removeBasketRow = (index) => {
        if (basket.length > 1) setBasket(basket.filter((_, i) => i !== index));
    };

    const updateBasketItem = (index, field, value) => {
        const updated = [...basket];
        updated[index][field] = value;
        if (field === 'productId') {
            const prod = products.find(p => p._id === value);
            updated[index].sellingPrice = prod?.sellingPrice || 0;
            updated[index].stock = prod?.quantity || 0;
        }
        setBasket(updated);
    };

    const grandTotal = basket.reduce((acc, item) => acc + (item.sellingPrice * item.quantitySold), 0);

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (!customerName) return toast.error("Please enter customer name");
        
        setIsSubmitting(true);
        try {
            const salePromises = basket.map(item => 
                API.post('/sales', {
                    productId: item.productId,
                    quantitySold: item.quantitySold,
                    customerName: customerName
                })
            );

            await Promise.all(salePromises);
            toast.success(`Success! Order completed for ${customerName}`);
            
            // Reset
            setBasket([{ productId: '', quantitySold: 1, sellingPrice: 0, stock: 0 }]);
            setCustomerName('');
            fetchData();
        } catch (error) {
            toast.error("One or more items failed. Check stock levels.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="flex justify-center p-20 text-violet-600"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            
            {/* --- 1. ANALYTICS BOARD --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
                    <TrendingUp className="absolute right-[-10px] bottom-[-10px] size-32 text-white/5 group-hover:scale-110 transition-transform" />
                    <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Revenue</p>
                    <h2 className="text-4xl font-black italic">₹{totalRevenue.toLocaleString('en-IN')}</h2>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Star Product</p>
                        <h2 className="text-xl font-black text-slate-800 uppercase">{starProductName}</h2>
                        <p className="text-[10px] font-bold text-amber-500 mt-1 flex items-center gap-1"><Star size={12} fill="currentColor"/> MOST SOLD ITEM</p>
                    </div>
                    <div className="p-4 bg-amber-50 text-amber-500 rounded-3xl"><Star size={24}/></div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white flex items-center justify-between">
                    <div>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Orders Processed</p>
                        <h2 className="text-3xl font-black text-slate-800">{salesHistory.length}</h2>
                    </div>
                    <div className="p-4 bg-violet-50 text-violet-600 rounded-3xl"><ReceiptIndianRupee size={24}/></div>
                </div>
            </div>

            {/* --- 2. MULTI-ITEM POS FORM --- */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white">
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-violet-600 text-white rounded-2xl"><ShoppingCart size={20} /></div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Checkout Counter</h3>
                    </div>
                    <input 
                        type="text" 
                        placeholder="Enter Customer Name..." 
                        className="bg-slate-50 border-none rounded-2xl px-6 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-violet-100 min-w-[250px]"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                    />
                </div>

                <div className="space-y-4 mb-8">
                    {basket.map((item, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-slate-50/50 p-5 rounded-[2rem] border border-dashed border-slate-200 animate-in slide-in-from-left-4">
                            <div className="flex-[3] space-y-1 w-full">
                                <p className="text-[9px] font-black text-slate-400 uppercase ml-2">Select Item</p>
                                <select 
                                    className="w-full bg-white border-none rounded-2xl p-4 text-sm font-bold shadow-sm outline-none"
                                    value={item.productId}
                                    onChange={(e) => updateBasketItem(index, 'productId', e.target.value)}
                                >
                                    <option value="">Choose product...</option>
                                    {products.map(p => (
                                        <option key={p._id} value={p._id} disabled={p.quantity === 0}>
                                            {p.name} (Stock: {p.quantity})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1 space-y-1 w-full">
                                <p className="text-[9px] font-black text-slate-400 uppercase ml-2">Qty</p>
                                <input 
                                    type="number" min="1" 
                                    className="w-full bg-white border-none rounded-2xl p-4 text-sm font-bold shadow-sm outline-none"
                                    value={item.quantitySold}
                                    onChange={(e) => updateBasketItem(index, 'quantitySold', parseInt(e.target.value))}
                                />
                            </div>
                            <div className="flex-1 space-y-1 w-full">
                                <p className="text-[9px] font-black text-slate-400 uppercase ml-2">Price</p>
                                <div className="w-full bg-slate-100/50 rounded-2xl p-4 text-sm font-black text-slate-600">
                                    ₹{(item.sellingPrice * item.quantitySold).toLocaleString('en-IN')}
                                </div>
                            </div>
                            <button onClick={() => removeBasketRow(index)} className="p-4 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={20}/></button>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-6 p-2">
                    <button onClick={addBasketRow} className="flex items-center gap-2 text-violet-600 font-black text-xs uppercase bg-violet-50 px-8 py-4 rounded-2xl hover:bg-violet-100 transition-all">
                        <Plus size={18}/> Add Another Item
                    </button>
                    
                    <div className="flex items-center gap-8">
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grand Total</p>
                            <h2 className="text-4xl font-black text-slate-900">₹{grandTotal.toLocaleString('en-IN')}</h2>
                        </div>
                        <button 
                            onClick={handleCheckout}
                            disabled={isSubmitting || basket[0].productId === ''}
                            className="bg-slate-900 text-white px-12 py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-slate-200 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-20"
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : <CreditCard size={22} />}
                            Complete Sale
                        </button>
                    </div>
                </div>
            </div>

            {/* --- 3. RECENT TRANSACTIONS TABLE --- */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                    <h3 className="text-xl font-black text-slate-900">Transaction History</h3>
                    <History className="text-slate-200" />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                            <tr>
                                <th className="px-8 py-5">Date</th>
                                <th className="px-4 py-5">Customer</th>
                                <th className="px-4 py-5">Product Details</th>
                                <th className="px-4 py-5">Qty</th>
                                <th className="px-4 py-5">Total</th>
                                <th className="px-8 py-5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {salesHistory.slice(0, 10).map((sale) => (
                                <tr key={sale._id} className="hover:bg-slate-50/50 transition-all">
                                    <td className="px-8 py-6 text-sm font-bold text-slate-500">
                                        {new Date(sale.createdAt).toLocaleDateString('en-IN')}
                                    </td>
                                    <td className="px-4 py-6 font-black text-slate-700">{sale.customerName}</td>
                                    <td className="px-4 py-6">
                                        <p className="font-bold text-slate-800 text-sm">{sale.product?.name}</p>
                                        <p className="text-[10px] text-slate-400 font-mono italic">#{sale._id.slice(-6).toUpperCase()}</p>
                                    </td>
                                    <td className="px-4 py-6">
                                        <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-black">{sale.quantitySold}</span>
                                    </td>
                                    <td className="px-4 py-6 font-black text-violet-600">₹{sale.totalPrice.toLocaleString('en-IN')}</td>
                                    <td className="px-8 py-6 text-right">
                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">Paid</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesManager;