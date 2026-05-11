import React, { useState, useEffect } from 'react';
import { 
    Plus, Edit3, Trash2, X, Search, Building2, Mail, 
    Phone, Loader2, Star, AlertTriangle, Tag 
} from 'lucide-react';
import { toast } from 'sonner';
import API from '../api/axios';

const SupplierManager = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null); 

    const [formData, setFormData] = useState({
        name: '', contactPerson: '', email: '', phone: '', address: '', category: 'Electronics', reliabilityRating: 5
    });

    const fetchSuppliers = async () => {
        try {
            const { data } = await API.get('/suppliers');
            setSuppliers(data);
        } catch (error) {
            toast.error("Failed to load suppliers");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchSuppliers(); }, []);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const setRating = (rating) => setFormData({ ...formData, reliabilityRating: rating });

    const openModal = (supplier = null) => {
        if (supplier) {
            setEditingId(supplier._id);
            setFormData({
                name: supplier.name, contactPerson: supplier.contactPerson,
                email: supplier.email, phone: supplier.phone,
                address: supplier.address || '', category: supplier.category,
                reliabilityRating: supplier.reliabilityRating || 5
            });
        } else {
            setEditingId(null);
            setFormData({ name: '', contactPerson: '', email: '', phone: '', address: '', category: 'Electronics', reliabilityRating: 5 });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await API.patch(`/suppliers/${editingId}`, formData);
                toast.success("Supplier updated!");
            } else {
                await API.post('/suppliers', formData);
                toast.success("Supplier added!");
            }
            setIsModalOpen(false);
            fetchSuppliers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Operation failed");
        }
    };

    const executeDelete = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/suppliers/${deleteTarget._id}`);
            toast.success(`${deleteTarget.name} removed`);
            setSuppliers(suppliers.filter(s => s._id !== deleteTarget._id));
            setDeleteTarget(null);
        } catch (error) {
            toast.error("Failed to delete");
        }
    };

    const filteredSuppliers = suppliers.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const RatingStars = ({ count }) => (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={12} className={star <= count ? "fill-amber-400 text-amber-400" : "text-slate-200"} />
            ))}
        </div>
    );

    if (isLoading) return <div className="flex justify-center p-20 text-slate-300"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-8 rounded-[2.5rem] shadow-sm border border-white">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                    <input 
                        type="text" placeholder="Search vendors..." 
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl font-medium focus:ring-2 focus:ring-violet-600 outline-none transition-all"
                        value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button onClick={() => openModal()} className="w-full md:w-auto bg-violet-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-violet-700 transition-all shadow-lg shadow-violet-100 active:scale-95">
                    <Plus size={20} /> Add Supplier
                </button>
            </div>

            {/* Table Area */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                <table className="w-full">
                    <thead className="text-left text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                        <tr>
                            <th className="pb-4">Supplier</th>
                            <th className="pb-4">Contact</th>
                            <th className="pb-4">Category</th>
                            <th className="pb-4 text-center">Reliability</th>
                            <th className="pb-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredSuppliers.map(supplier => (
                            <tr key={supplier._id} className="group hover:bg-[#FFF9F6] transition-all">
                                <td className="py-6">
                                    <p className="font-bold text-slate-800 flex items-center gap-2"><Building2 size={16} className="text-violet-400"/> {supplier.name}</p>
                                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1"><Mail size={10}/> {supplier.email}</p>
                                </td>
                                <td className="py-6 text-sm text-slate-700 font-bold">{supplier.contactPerson}</td>
                                <td className="py-6">
                                    <span className="px-3 py-1 bg-violet-50 text-violet-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-violet-100 flex items-center gap-1 w-fit">
                                        <Tag size={10}/> {supplier.category}
                                    </span>
                                </td>
                                <td className="py-6">
                                    <div className="flex flex-col items-center gap-1">
                                        <RatingStars count={supplier.reliabilityRating || 5} />
                                    </div>
                                </td>
                                <td className="py-6 text-right">
                                    <div className="flex justify-end gap-1">
                                        <button onClick={() => openModal(supplier)} className="p-2 text-slate-300 hover:text-violet-600 transition-colors"><Edit3 size={18}/></button>
                                        <button onClick={() => setDeleteTarget(supplier)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* --- ADD/EDIT MODAL (MODERN TRANSITION) --- */}
            <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-500 ${isModalOpen ? 'opacity-100 pointer-events-auto backdrop-blur-sm' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-slate-900/40" onClick={() => setIsModalOpen(false)}></div>
                <div className={`bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl p-8 border border-white relative transition-all duration-500 transform ${isModalOpen ? 'translate-y-0 scale-100' : 'translate-y-12 scale-95'}`}>
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-2xl font-black text-slate-900">{editingId ? 'Edit Supplier' : 'New Vendor'}</h3>
                        <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-xl hover:rotate-90 transition-all duration-300"><X size={20} /></button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Company Name" required className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium focus:ring-2 focus:ring-violet-600 outline-none" />
                        <div className="grid grid-cols-2 gap-4">
                            <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleInputChange} placeholder="Contact Person" required className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium focus:ring-2 focus:ring-violet-600" />
                            <select name="category" value={formData.category} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium">
                                <option value="Electronics">Electronics</option>
                                <option value="Furniture">Furniture</option>
                                <option value="Apparel">Apparel</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" required className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium" />
                            <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Phone" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-medium" />
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Reliability Rating</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button key={num} type="button" onClick={() => setRating(num)} className={`p-2 rounded-xl flex-1 transition-all ${formData.reliabilityRating === num ? "bg-white shadow-sm scale-110" : "opacity-30"}`}>
                                        <Star size={20} className="fill-amber-400 text-amber-400 mx-auto" />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="w-full py-4 bg-violet-600 text-white rounded-2xl font-bold hover:bg-violet-700 shadow-lg shadow-violet-100 transition-all active:scale-95">
                            {editingId ? 'Save Changes' : 'Create Vendor'}
                        </button>
                    </form>
                </div>
            </div>

            {/* --- DELETE MODAL (MODERN TRANSITION) --- */}
            <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-500 ${deleteTarget ? 'opacity-100 pointer-events-auto backdrop-blur-md' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-slate-900/60" onClick={() => setDeleteTarget(null)}></div>
                <div className={`bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 border border-white relative transition-all duration-500 transform ${deleteTarget ? 'scale-100 rotate-0' : 'scale-75 rotate-3'}`}>
                    <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><AlertTriangle size={40} /></div>
                    <h3 className="text-2xl font-black text-slate-900 text-center mb-2">Delete Vendor?</h3>
                    <p className="text-slate-500 text-sm text-center mb-8">Removing <span className="font-bold">{deleteTarget?.name}</span> is permanent.</p>
                    <div className="flex flex-col gap-3">
                        <button onClick={executeDelete} className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-100">Confirm Delete</button>
                        <button onClick={() => setDeleteTarget(null)} className="w-full py-4 bg-slate-50 text-slate-500 rounded-2xl font-bold hover:bg-slate-100 transition-all">Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupplierManager;