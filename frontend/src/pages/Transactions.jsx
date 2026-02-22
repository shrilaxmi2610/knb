import { useState, useEffect } from 'react';
import api from '../services/api';
import DashboardLayout from '../layout/DashboardLayout';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Calendar } from 'lucide-react';

const months = [
    { value: '', label: 'All Months' },
    { value: '1', label: 'January' }, { value: '2', label: 'February' },
    { value: '3', label: 'March' }, { value: '4', label: 'April' },
    { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' },
    { value: '9', label: 'September' }, { value: '10', label: 'October' },
    { value: '11', label: 'November' }, { value: '12', label: 'December' }
];

const currentYear = new Date().getFullYear();
const years = [{ value: '', label: 'All Years' }];
for (let y = currentYear; y >= currentYear - 5; y--) {
    years.push({ value: String(y), label: String(y) });
}

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ totalCredits: 0, totalDebits: 0, netChange: 0 });
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const params = {};
            if (month) params.month = month;
            if (year) params.year = year;
            const res = await api.get('/transactions', { params });
            setTransactions(res.data.transactions);
            setSummary(res.data.summary);
        } catch (err) {
            console.error('Fetch transactions error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [month, year]);

    return (
        <DashboardLayout>
            <div className="animate-fade-in">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Transaction History</h1>

                {/* Filters */}
                <div className="flex flex-wrap gap-4 mb-6">
                    <select
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white min-w-[160px] focus:border-gold"
                    >
                        {months.map((m) => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                    <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white min-w-[120px] focus:border-gold"
                    >
                        {years.map((y) => (
                            <option key={y.value} value={y.value}>{y.label}</option>
                        ))}
                    </select>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-green-500">
                        <div className="flex items-center gap-2 mb-2">
                            <ArrowDownLeft className="w-5 h-5 text-green-500" />
                            <span className="text-sm text-gray-500 font-medium">Total Credits</span>
                        </div>
                        <p className="text-xl font-bold text-green-600">₹{summary.totalCredits.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-red-500">
                        <div className="flex items-center gap-2 mb-2">
                            <ArrowUpRight className="w-5 h-5 text-red-500" />
                            <span className="text-sm text-gray-500 font-medium">Total Debits</span>
                        </div>
                        <p className="text-xl font-bold text-red-600">₹{summary.totalDebits.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-gold">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-5 h-5 text-gold" />
                            <span className="text-sm text-gray-500 font-medium">Net Change</span>
                        </div>
                        <p className={`text-xl font-bold ${summary.netChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ₹{summary.netChange.toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>

                {/* Transaction Table */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <div className="w-8 h-8 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                            <Calendar className="w-12 h-12 mb-3" />
                            <p className="text-lg font-medium">No transactions found for this period.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-left">
                                        <th className="px-5 py-3.5 font-semibold text-gray-600">Date</th>
                                        <th className="px-5 py-3.5 font-semibold text-gray-600">Description</th>
                                        <th className="px-5 py-3.5 font-semibold text-gray-600">From</th>
                                        <th className="px-5 py-3.5 font-semibold text-gray-600">To</th>
                                        <th className="px-5 py-3.5 font-semibold text-gray-600">Type</th>
                                        <th className="px-5 py-3.5 font-semibold text-gray-600 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((txn, i) => (
                                        <tr
                                            key={txn._id}
                                            className={`border-t border-gray-100 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                                        >
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                {new Date(txn.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-5 py-3.5">{txn.description}</td>
                                            <td className="px-5 py-3.5 font-mono text-xs">{txn.fromAccount}</td>
                                            <td className="px-5 py-3.5 font-mono text-xs">{txn.toAccount}</td>
                                            <td className="px-5 py-3.5">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${txn.type === 'credit'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {txn.type === 'credit' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                                                    {txn.type === 'credit' ? 'Credit' : 'Debit'}
                                                </span>
                                            </td>
                                            <td className={`px-5 py-3.5 text-right font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Transactions;
