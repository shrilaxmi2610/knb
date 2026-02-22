import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import { User, Mail, Phone, Edit3, Lock, LogOut, Save, X } from 'lucide-react';

const Profile = () => {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState({ name: '', phone: '' });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/auth/profile');
                setProfile(res.data);
                setEditData({ name: res.data.name, phone: res.data.phone });
            } catch (err) {
                console.error('Profile fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        try {
            const res = await api.put('/auth/profile', editData);
            setProfile(res.data.user);
            updateUser({ ...user, name: res.data.user.name });
            setEditing(false);
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        if (passwordData.newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }

        try {
            await api.put('/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setChangingPassword(false);
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setMessage({ type: 'success', text: 'Password changed successfully' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Password change failed' });
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="animate-fade-in max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Profile</h1>

                {/* Messages */}
                {message.text && (
                    <div className={`${message.type === 'success' ? 'alert-success' : 'alert-error'} mb-5 text-sm`}>
                        {message.text}
                    </div>
                )}

                {/* Personal Details */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <User className="w-5 h-5 text-gold" />
                            <h2 className="text-lg font-semibold text-gray-800">Personal Details</h2>
                        </div>
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="flex items-center gap-1.5 px-4 py-2 border-2 border-gold text-gold rounded-lg text-sm font-medium hover:bg-gold hover:text-white transition-all duration-200 cursor-pointer"
                            >
                                <Edit3 className="w-4 h-4" /> Edit
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                                <input
                                    type="text"
                                    value={editData.name}
                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                                <input
                                    type="tel"
                                    value={editData.phone}
                                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                    required
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gold text-white rounded-lg font-medium hover:bg-gold-dark transition-colors cursor-pointer"
                                >
                                    <Save className="w-4 h-4" /> Save
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setEditing(false); setEditData({ name: profile.name, phone: profile.phone }); }}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" /> Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 py-2">
                                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                                    <User className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Name</p>
                                    <p className="text-sm font-semibold text-gray-800">{profile?.name}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 py-2">
                                <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                                    <Mail className="w-4 h-4 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Email</p>
                                    <p className="text-sm font-semibold text-gray-800">{profile?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 py-2">
                                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
                                    <Phone className="w-4 h-4 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Phone</p>
                                    <p className="text-sm font-semibold text-gray-800">{profile?.phone}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Security */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
                        <Lock className="w-5 h-5 text-gold" />
                        <h2 className="text-lg font-semibold text-gray-800">Security</h2>
                    </div>

                    {changingPassword ? (
                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
                                <input
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                    required
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gold text-white rounded-lg font-medium hover:bg-gold-dark transition-colors cursor-pointer"
                                >
                                    <Save className="w-4 h-4" /> Update Password
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setChangingPassword(false); setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' }); }}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" /> Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <button
                            onClick={() => setChangingPassword(true)}
                            className="flex items-center gap-2 px-5 py-2.5 border-2 border-gold text-gold rounded-lg font-medium hover:bg-gold hover:text-white transition-all duration-200 cursor-pointer"
                        >
                            <Lock className="w-4 h-4" /> Change Password
                        </button>
                    )}
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                    <LogOut className="w-4 h-4" /> Logout
                </button>
            </div>
        </DashboardLayout>
    );
};

export default Profile;
