import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'; 
import { toast } from 'sonner'; 
import API from '../api/axios'; 

function RegisterPage() {
    const navigate = useNavigate();
    
    // State management
    const [role, setRole] = useState('Staff'); 
    const [showPassword, setShowPassword] = useState(false); 
    const [isSubmitting, setIsSubmitting] = useState(false); 
    const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await API.post('/users/register', {
                name: formData.fullName,
                email: formData.email,
                password: formData.password,
                role: role.toLowerCase() 
            });

            toast.success(response.data.message || "Registration successful!");

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (error) {
            const errorMsg = error.response?.data?.message || "Registration failed. Please try again.";
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 md:p-6 relative overflow-hidden">
            
            {/* --- BACKGROUND DECORATIVE ELEMENTS --- */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-5%] right-[-10%] md:top-[-10%] md:right-[-10%] w-64 h-64 md:w-96 md:h-96 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
                <div className="absolute bottom-[-5%] left-[-10%] md:bottom-[-10%] md:left-[-10%] w-64 h-64 md:w-96 md:h-96 bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            </div>

            {/* --- BACK TO HOME BUTTON --- */}
            <button 
                onClick={() => navigate('/')}
                className="absolute top-4 left-4 md:top-8 md:left-8 flex items-center gap-2 text-slate-500 hover:text-violet-600 transition-colors font-medium z-20 text-sm md:text-base"
            >
                <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" /> Back to Home
            </button>

            {/* --- REGISTER CARD --- */}
            <div className="bg-white/80 backdrop-blur-xl p-6 sm:p-10 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl border border-white/50 w-full max-w-md z-10">
                <div className="text-center mb-6 md:mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-amber-100 mb-4 shadow-inner">
                        <UserPlus className="w-6 h-6 md:w-8 md:h-8 text-amber-600" />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Create Account</h1>
                    <p className="text-sm md:text-base text-slate-500 mt-2 font-medium px-2">Join the inventory management system</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4 md:space-y-5">
                    
                    {/* Role Selector */}
                    <div className="p-1 bg-slate-100 rounded-xl md:rounded-2xl flex items-center justify-between mb-2">
                        {['Manager', 'Staff'].map((r) => (
                            <button
                                key={r}
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => setRole(r)}
                                className={`flex-1 py-2 md:py-2.5 text-xs md:text-sm font-bold rounded-lg md:rounded-xl transition-all ${
                                    role === r 
                                    ? 'bg-white text-slate-900 shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    {/* Full Name Input */}
                    <div className="space-y-1.5 md:space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User className="w-5 h-5 text-slate-400" />
                            </div>
                            <input 
                                type="text" 
                                required
                                disabled={isSubmitting}
                                className="w-full pl-11 pr-4 py-3 md:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-600/10 focus:border-violet-600 transition-all font-medium text-base disabled:opacity-50"
                                placeholder="John Doe"
                                value={formData.fullName}
                                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                            />
                        </div>
                    </div>

                    {/* Email Input */}
                    <div className="space-y-1.5 md:space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="w-5 h-5 text-slate-400" />
                            </div>
                            <input 
                                type="email" 
                                required
                                disabled={isSubmitting}
                                className="w-full pl-11 pr-4 py-3 md:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-600/10 focus:border-violet-600 transition-all font-medium text-base disabled:opacity-50"
                                placeholder="name@company.com"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1.5 md:space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="w-5 h-5 text-slate-400" />
                            </div>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                required
                                disabled={isSubmitting}
                                className="w-full pl-11 pr-12 py-3 md:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-600/10 focus:border-violet-600 transition-all font-medium text-base disabled:opacity-50"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-violet-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button with Loader */}
                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full flex justify-center items-center gap-2 bg-slate-900 text-white py-3.5 md:py-4 rounded-2xl font-bold md:text-lg hover:bg-slate-800 transition-all shadow-lg active:scale-95 mt-4 disabled:bg-slate-700"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <UserPlus className="w-5 h-5" />
                        )}
                        {isSubmitting ? "Creating Account..." : `Create ${role} Account`}
                    </button>
                </form>

                {/* --- REDIRECT TO LOGIN --- */}
                <p className="text-center mt-6 md:mt-8 text-sm md:text-base text-slate-600 font-medium">
                    Already have an account?{' '}
                    <button onClick={() => navigate('/login')} className="text-violet-600 font-bold hover:underline">
                        Sign in instead
                    </button>
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;