import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'sonner';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isAdminResponse, setIsAdminResponse] = useState(false); // Tracks if the user is an Admin

    const handleRequest = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // This hits the hybrid route in your backend
            const { data } = await API.post('/users/forgot-password', { email });
            
            // Capture the role flag from the backend
            setIsAdminResponse(data.isAdmin); 
            setIsSubmitted(true);
            
            toast.success(data.message);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5E1DA] p-4">
            <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl border border-white animate-in fade-in zoom-in duration-300">
                
                {/* Back Button */}
                <Link to="/login" className="flex items-center gap-2 text-slate-400 mb-8 hover:text-violet-600 transition-colors text-sm font-black uppercase tracking-tight">
                    <ArrowLeft size={16} /> Back to Login
                </Link>

                {/* DYNAMIC HEADER SECTION */}
                <div className="text-center mb-10">
                    <div className={`w-16 h-16 ${isSubmitted && isAdminResponse ? 'bg-violet-50 text-violet-600' : 'bg-slate-50 text-slate-400'} rounded-3xl flex items-center justify-center mx-auto mb-4 transition-all duration-500`}>
                        {isSubmitted ? (
                            isAdminResponse ? <Inbox size={32} /> : <CheckCircle2 size={32} className="text-emerald-500" />
                        ) : (
                            <Mail size={32} />
                        )}
                    </div>
                    
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                        {!isSubmitted ? "Forgot Password?" : (isAdminResponse ? "Admin Recovery" : "Request Sent")}
                    </h2>
                    
                    <p className="text-slate-400 mt-2 font-medium">
                        {!isSubmitted 
                            ? "Enter your email to reset your security credentials." 
                            : (isAdminResponse ? "Emergency reset link sent." : "Waiting for admin approval.")}
                    </p>
                </div>

                {!isSubmitted ? (
                    /* INITIAL FORM VIEW */
                    <form onSubmit={handleRequest} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">Register Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                <input 
                                    type="email" 
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-violet-500 font-bold text-slate-600 transition-all outline-none"
                                    placeholder="Enter your work email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <button 
                            disabled={isLoading}
                            type="submit" 
                            className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-violet-100 flex items-center justify-center gap-2 active:scale-[0.98]"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Request Reset <Send size={18} />
                                </>
                            )}
                        </button>
                    </form>
                ) : (
                    /* DYNAMIC SUCCESS VIEW */
                    <div className="space-y-6">
                        <div className={`${isAdminResponse ? 'bg-violet-50 border-violet-100' : 'bg-emerald-50 border-emerald-100'} p-8 rounded-[2.5rem] border text-center space-y-4 animate-in slide-in-from-bottom-4 duration-500`}>
                            <div className="space-y-2">
                                <p className={`font-black text-lg ${isAdminResponse ? 'text-violet-900' : 'text-emerald-900'}`}>
                                    {isAdminResponse ? "Check Your Gmail" : "Notification Sent"}
                                </p>
                                <p className={`text-sm ${isAdminResponse ? 'text-violet-600' : 'text-emerald-600'} font-medium leading-relaxed`}>
                                    {isAdminResponse ? (
                                        // ADMIN MESSAGE
                                        "We have sent a secure reset link to your administrator email. Please click the link within 10 minutes to update your password."
                                    ) : (
                                        // STAFF/MANAGER MESSAGE
                                        "Your reset request has been logged. Please contact the System Administrator to receive your temporary password once approved."
                                    )}
                                </p>
                            </div>
                            
                            {isAdminResponse && (
                                <div className="pt-2">
                                     <p className="text-[10px] text-violet-400 font-black uppercase tracking-widest">
                                        Link expires in 10 minutes
                                    </p>
                                </div>
                            )}
                        </div>

                        <Link 
                            to="/login"
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-center block shadow-lg hover:bg-slate-800 transition-all active:scale-[0.98]"
                        >
                            Return to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;