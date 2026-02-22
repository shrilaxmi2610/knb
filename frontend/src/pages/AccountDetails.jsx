import { useState, useEffect } from 'react';
import api from '../services/api';
import DashboardLayout from '../layout/DashboardLayout';
import { User, CreditCard, Mail, Phone, Hash, Briefcase, Wallet, Calendar, ShieldCheck } from 'lucide-react';

const AccountDetails = () => {
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await api.get('/account/details');
                setAccount(res.data);
            } catch (err) {
                console.error('Account details fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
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

    const { personalInfo, accountInfo } = account || {};

    const InfoRow = ({ icon: Icon, label, value, iconBg = 'bg-gray-100', iconColor = 'text-gray-600' }) => (
        <div className="flex items-center gap-4 py-3">
            <div className={`w-9 h-9 ${iconBg} rounded-lg flex items-center justify-center shrink-0`}>
                <Icon className={`w-4.5 h-4.5 ${iconColor}`} />
            </div>
            <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{label}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{value || '—'}</p>
            </div>
        </div>
    );

    return (
        <DashboardLayout>
            <div className="animate-fade-in">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Account Details</h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
                            <User className="w-5 h-5 text-gold" />
                            <h2 className="text-lg font-semibold text-gray-800">Personal Information</h2>
                        </div>
                        <div className="space-y-1">
                            <InfoRow icon={User} label="Full Name" value={personalInfo?.name} iconBg="bg-blue-50" iconColor="text-blue-600" />
                            <InfoRow icon={Mail} label="Email Address" value={personalInfo?.email} iconBg="bg-purple-50" iconColor="text-purple-600" />
                            <InfoRow icon={Phone} label="Phone Number" value={personalInfo?.phone} iconBg="bg-green-50" iconColor="text-green-600" />
                        </div>
                    </div>

                    {/* Account Information */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
                            <CreditCard className="w-5 h-5 text-gold" />
                            <h2 className="text-lg font-semibold text-gray-800">Account Information</h2>
                        </div>
                        <div className="space-y-1">
                            <InfoRow icon={Hash} label="Account Number" value={accountInfo?.accountNumber} iconBg="bg-blue-50" iconColor="text-blue-600" />
                            <InfoRow icon={Briefcase} label="Account Type" value={accountInfo?.accountType} iconBg="bg-purple-50" iconColor="text-purple-600" />
                            <InfoRow icon={Wallet} label="Balance" value={`₹${(accountInfo?.balance || 0).toLocaleString('en-IN')}`} iconBg="bg-amber-50" iconColor="text-gold" />
                            <InfoRow icon={ShieldCheck} label="Status" value={accountInfo?.status} iconBg="bg-green-50" iconColor="text-green-600" />
                            <InfoRow icon={Calendar} label="Opened On" value={accountInfo?.openedOn ? new Date(accountInfo.openedOn).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'} iconBg="bg-red-50" iconColor="text-red-500" />
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AccountDetails;
