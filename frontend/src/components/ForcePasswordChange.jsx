import React, { useState } from 'react';
import { ShieldAlert, Lock, CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import API from '../api/axios';

const ForcePasswordChange = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const navigate = useNavigate();

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) return toast.error("Passwords do not match");
        if (password.length < 6) return toast.error("Password must be at least 6 characters");

        setIsUpdating(true);
        try {
            await API.put('/users/profile/password', { password });
            toast.success("Security updated! Please login with your new password.");
            
            localStorage.clear(); 
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || "Update failed");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFF9F6] flex items-center justify-center p-6">
            <div className="bg-white w-full max-w-md rounded-[3rem] shadow-xl border border-white p-10 space-y-8 animate-in zoom-in-95 duration-500">
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-20 h-20 bg-amber-50 rounded-[2rem] flex items-center justify-center text-amber-500 shadow-inner">
                        <ShieldAlert size={40} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Secure Your Account</h2>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Temporary Access Detected</p>
                    </div>
                </div>

                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        Your account was accessed via a temporary reset. For your security, you must set a private password before accessing the dashboard.
                    </p>
                </div>

                <form onSubmit={handleUpdate} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                            <input 
                                type="password" 
                                required 
                                placeholder="Min. 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 text-sm outline-none ring-2 ring-transparent focus:ring-violet-100 transition-all font-bold"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Confirm New Password</label>
                        <div className="relative">
                            <CheckCircle className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                            <input 
                                type="password" 
                                required 
                                placeholder="Repeat password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 text-sm outline-none ring-2 ring-transparent focus:ring-violet-100 transition-all font-bold"
                            />
                        </div>
                    </div>

                    <button 
                        disabled={isUpdating}
                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all"
                    >
                        {isUpdating ? <Loader2 className="animate-spin" size={20}/> : (
                            <>Update Security <ArrowRight size={18}/></>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ForcePasswordChange;