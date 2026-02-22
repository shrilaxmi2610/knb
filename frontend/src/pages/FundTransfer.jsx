import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import { Send, Wallet, Lock, X, CheckCircle } from 'lucide-react';

const FundTransfer = () => {
    const { updateUser } = useAuth();
    const [balance, setBalance] = useState(0);
    const [formData, setFormData] = useState({
        recipientAccountNumber: '',
        amount: '',
        description: ''
    });
    const [showModal, setShowModal] = useState(false);
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                const res = await api.get('/account/dashboard');
                setBalance(res.data.balance);
            } catch (err) {
                console.error('Fetch balance error:', err);
            }
        };
        fetchBalance();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleContinue = (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (!formData.recipientAccountNumber || !formData.amount) {
            setMessage({ type: 'error', text: 'Please fill in all required fields' });
            return;
        }
        if (parseFloat(formData.amount) <= 0) {
            setMessage({ type: 'error', text: 'Amount must be greater than zero' });
            return;
        }
        if (parseFloat(formData.amount) > balance) {
            setMessage({ type: 'error', text: 'Insufficient balance' });
            return;
        }

        setShowModal(true);
        setPassword('');
    };

    const handleConfirmTransfer = async () => {
        if (!password) {
            setMessage({ type: 'error', text: 'Please enter your password' });
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/transactions/transfer', {
                recipientAccountNumber: formData.recipientAccountNumber,
                amount: parseFloat(formData.amount),
                description: formData.description,
                password
            });

            setBalance(res.data.newBalance);
            updateUser((prev) => ({ ...prev, balance: res.data.newBalance }));
            setMessage({ type: 'success', text: `₹${parseFloat(formData.amount).toLocaleString('en-IN')} transferred successfully!` });
            setShowModal(false);
            setFormData({ recipientAccountNumber: '', amount: '', description: '' });
            setPassword('');
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Transfer failed' });
            setShowModal(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="animate-fade-in max-w-lg mx-auto">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Fund Transfer</h1>

                <div className="bg-white rounded-xl shadow-md p-6">
                    {/* Balance */}
                    <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100">
                        <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                            <Wallet className="w-5 h-5 text-gold" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Available Balance</p>
                            <p className="text-xl font-bold text-gold">₹{balance.toLocaleString('en-IN')}</p>
                        </div>
                    </div>

                    {/* Messages */}
                    {message.text && (
                        <div className={`${message.type === 'success' ? 'alert-success' : 'alert-error'} mb-5 text-sm flex items-center gap-2`}>
                            {message.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0" />}
                            {message.text}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleContinue} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Recipient Account Number</label>
                            <input
                                type="text"
                                name="recipientAccountNumber"
                                value={formData.recipientAccountNumber}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                placeholder="Enter 10-digit account number"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹)</label>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                placeholder="Enter amount"
                                min="1"
                                step="0.01"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
                            <input
                                type="text"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                placeholder="E.g. Rent payment, Gift, etc."
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-gold text-white font-semibold rounded-lg hover:bg-gold-dark transition-colors duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                            Continue
                        </button>
                    </form>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-scale-in">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-bold text-gray-800">Confirm Transfer</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 mb-5 text-sm space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-500">To Account</span>
                                <span className="font-semibold font-mono">{formData.recipientAccountNumber}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Amount</span>
                                <span className="font-bold text-gold">₹{parseFloat(formData.amount).toLocaleString('en-IN')}</span>
                            </div>
                            {formData.description && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Description</span>
                                    <span className="font-medium">{formData.description}</span>
                                </div>
                            )}
                        </div>

                        <div className="mb-5">
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                <Lock className="w-4 h-4 inline mr-1" />
                                Enter your password to confirm
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                                placeholder="Your account password"
                                autoFocus
                            />
                        </div>

                        <button
                            onClick={handleConfirmTransfer}
                            disabled={loading}
                            className="w-full py-3 bg-gold text-white font-semibold rounded-lg hover:bg-gold-dark transition-colors duration-200 disabled:opacity-60 cursor-pointer"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Processing...
                                </span>
                            ) : 'Confirm Transfer'}
                        </button>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default FundTransfer;
