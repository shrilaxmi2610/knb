import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import DashboardLayout from '../layout/DashboardLayout';
import { CreditCard, ArrowLeftRight, Send, Wallet, Hash, Briefcase } from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();
    const [dashData, setDashData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get('/account/dashboard');
                setDashData(res.data);
            } catch (err) {
                console.error('Dashboard fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
                </div>
            </DashboardLayout>
        );
    }

    const data = dashData || {};

    return (
        <DashboardLayout>
            <div className="animate-fade-in">
                {/* Welcome */}
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        Welcome, <span className="text-gold">{data.name || user?.name || 'User'}</span>
                    </h1>
                    <p className="text-gray-500 mt-1">Here's your account overview</p>
                </div>

                {/* Account Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                    {/* Account Number */}
                    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                <Hash className="w-5 h-5 text-dark-blue" />
                            </div>
                            <span className="text-sm text-gray-500 font-medium">Account Number</span>
                        </div>
                        <p className="text-lg font-bold text-gray-800 tracking-wide">{data.accountNumber || '—'}</p>
                    </div>

                    {/* Account Type */}
                    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                <Briefcase className="w-5 h-5 text-purple-600" />
                            </div>
                            <span className="text-sm text-gray-500 font-medium">Account Type</span>
                        </div>
                        <p className="text-lg font-bold text-gray-800">{data.accountType || 'Savings'}</p>
                    </div>

                    {/* Current Balance */}
                    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300 sm:col-span-2 lg:col-span-1">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                                <Wallet className="w-5 h-5 text-gold" />
                            </div>
                            <span className="text-sm text-gray-500 font-medium">Current Balance</span>
                        </div>
                        <p className="text-2xl font-bold text-gold">₹{(data.balance || 0).toLocaleString('en-IN')}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Link
                            to="/transfer"
                            className="flex items-center gap-3 px-5 py-4 bg-white border-2 border-gray-200 rounded-xl text-gray-700 font-medium hover:border-gold hover:bg-gold hover:text-white transition-all duration-200 group"
                        >
                            <Send className="w-5 h-5 group-hover:text-white text-gold" />
                            Transfer Money
                        </Link>
                        <Link
                            to="/transactions"
                            className="flex items-center gap-3 px-5 py-4 bg-white border-2 border-gray-200 rounded-xl text-gray-700 font-medium hover:border-gold hover:bg-gold hover:text-white transition-all duration-200 group"
                        >
                            <ArrowLeftRight className="w-5 h-5 group-hover:text-white text-gold" />
                            View Transactions
                        </Link>
                        <Link
                            to="/account"
                            className="flex items-center gap-3 px-5 py-4 bg-white border-2 border-gray-200 rounded-xl text-gray-700 font-medium hover:border-gold hover:bg-gold hover:text-white transition-all duration-200 group"
                        >
                            <CreditCard className="w-5 h-5 group-hover:text-white text-gold" />
                            Account Details
                        </Link>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Dashboard;
