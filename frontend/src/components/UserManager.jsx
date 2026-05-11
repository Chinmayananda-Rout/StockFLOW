import React, { useState, useEffect } from 'react';
import { 
    UserCheck, UserX, Shield, Users, Mail, Key,
    Loader2, Trash2, Edit3, AlertTriangle, CheckCircle, XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import API from '../api/axios';

const UserManager = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [activeUsers, setActiveUsers] = useState([]);
    const [resetRequests, setResetRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [tempPassModal, setTempPassModal] = useState(null);
    const fetchData = async () => {
        try {
            const [pendingRes, activeRes] = await Promise.all([
                API.get('/users/pending'),
                API.get('/users/active')
            ]);
            
            setPendingUsers(pendingRes.data);
            
            // Separate active users from those who just requested a password reset
            const active = activeRes.data.filter(u => !u.resetRequestPending);
            const resets = activeRes.data.filter(u => u.resetRequestPending);
            
            setActiveUsers(active);
            setResetRequests(resets);
        } catch (error) {
            toast.error("Failed to load user data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleApprove = async (id) => {
        try {
            await API.put(`/users/${id}/approve`);
            toast.success("User access granted!");
            fetchData();
        } catch (error) {
            toast.error("Approval failed");
        }
    };

    const handleApproveReset = async (id) => {
        try {
            const res = await API.put(`/users/${id}/approve-reset`);
            // Show the modal with the temporary password
            setTempPassModal({
                name: resetRequests.find(u => u._id === id)?.name,
                password: res.data.tempPassword
            });
            fetchData();
        } catch (error) {
            toast.error("Failed to approve reset");
        }
    };

    const handleReject = async (id, name) => {
        if (window.confirm(`Reject registration for ${name}?`)) {
            try {
                await API.delete(`/users/${id}`);
                toast.success("Registration rejected");
                fetchData();
            } catch (error) {
                toast.error("Action failed");
            }
        }
    };

    const handleDeleteUser = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/users/${deleteTarget._id}`);
            toast.success("User removed from system");
            fetchData();
            setDeleteTarget(null);
        } catch (error) {
            toast.error("Failed to delete user");
        }
    };

    if (isLoading) return <div className="flex justify-center p-20 text-slate-300"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500 pb-20">
            
            {/* --- SECTION 1: PASSWORD RESET REQUESTS (NEW) --- */}
            {resetRequests.length > 0 && (
                <section className="space-y-4">
                    <div className="flex items-center gap-3 px-4">
                        <div className="p-2 bg-violet-100 text-violet-600 rounded-lg"><Key size={20}/></div>
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Password Reset Requests</h2>
                        <span className="bg-violet-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                            {resetRequests.length}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {resetRequests.map(user => (
                            <div key={user._id} className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-violet-100 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="h-12 w-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center font-bold text-xl">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 bg-violet-600 text-white rounded-md">
                                            Pending Approval
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-slate-800">{user.name}</h3>
                                    <p className="text-xs text-slate-400 mb-6 flex items-center gap-1"><Mail size={12}/> {user.email}</p>
                                </div>
                                <button 
                                    onClick={() => handleApproveReset(user._id)}
                                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-violet-600 transition-all shadow-lg shadow-slate-200"
                                >
                                    Approve & Generate Password
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* --- SECTION 2: PENDING APPROVALS --- */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Users size={20}/></div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Access Requests</h2>
                </div>

                {pendingUsers.length === 0 ? (
                    <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[2rem] p-10 text-center text-slate-400 font-medium italic">
                        No pending registration requests
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendingUsers.map(user => (
                            <div key={user._id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-white flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xl">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-slate-50 text-slate-400 rounded-md">
                                            {user.role}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-slate-800">{user.name}</h3>
                                    <p className="text-xs text-slate-400 mb-6 flex items-center gap-1"><Mail size={12}/> {user.email}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleApprove(user._id)} className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
                                        <CheckCircle size={14}/> Approve
                                    </button>
                                    <button onClick={() => handleReject(user._id, user.name)} className="px-4 bg-red-50 text-red-500 py-3 rounded-xl font-bold text-xs hover:bg-red-100 transition-all">
                                        <UserX size={16}/>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* --- SECTION 3: SYSTEM DIRECTORY --- */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Shield size={20}/></div>
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">System Directory</h2>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-white overflow-hidden">
                    <table className="w-full">
                        <thead className="text-left text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                            <tr>
                                <th className="pb-4">User</th>
                                <th className="pb-4">Role</th>
                                <th className="pb-4">Joined</th>
                                <th className="pb-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {activeUsers.map(user => (
                                <tr key={user._id} className="group hover:bg-slate-50/50 transition-all">
                                    <td className="py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center font-bold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{user.name}</p>
                                                <p className="text-xs text-slate-400">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                                            user.role === 'admin' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                            user.role === 'manager' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                            'bg-slate-50 text-slate-600 border-slate-100'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="py-6 text-xs text-slate-400 font-medium">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="py-6 text-right">
                                        <button onClick={() => setDeleteTarget(user)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                                            <Trash2 size={18}/>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* --- MODAL: TEMP PASSWORD REVEAL (NEW) --- */}
            {tempPassModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setTempPassModal(null)}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 border border-white relative animate-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><CheckCircle size={40} /></div>
                        <h3 className="text-2xl font-black text-slate-900 text-center mb-2">Reset Approved!</h3>
                        <p className="text-slate-500 text-sm text-center mb-6">Please share this temporary password with <span className="font-bold text-slate-800">{tempPassModal.name}</span>:</p>
                        
                        <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 mb-8 select-all">
                            <p className="text-center font-mono text-3xl font-black text-violet-600 tracking-widest">
                                {tempPassModal.password}
                            </p>
                        </div>
                        
                        <button onClick={() => setTempPassModal(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all">
                            Done, I've Shared It
                        </button>
                    </div>
                </div>
            )}

            {/* --- MODAL: DELETE CONFIRMATION --- */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setDeleteTarget(null)}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 border border-white relative animate-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><AlertTriangle size={40} /></div>
                        <h3 className="text-2xl font-black text-slate-900 text-center mb-2">Revoke Access?</h3>
                        <p className="text-slate-500 text-sm text-center mb-8">Removing <span className="font-bold">{deleteTarget?.name}</span> will instantly block their dashboard access.</p>
                        <div className="flex flex-col gap-3">
                            <button onClick={handleDeleteUser} className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 shadow-lg shadow-red-100 transition-all">Revoke Access</button>
                            <button onClick={() => setDeleteTarget(null)} className="w-full py-4 bg-slate-50 text-slate-500 rounded-2xl font-bold hover:bg-slate-100 transition-all">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManager;