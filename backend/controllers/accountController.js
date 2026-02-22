const User = require('../models/User');

// Get dashboard data
exports.getDashboard = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            name: user.name,
            email: user.email,
            accountNumber: user.accountNumber,
            accountType: user.accountType,
            balance: user.balance,
            createdAt: user.createdAt
        });
    } catch (err) {
        console.error('Dashboard error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get account details
exports.getAccountDetails = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            personalInfo: {
                name: user.name,
                email: user.email,
                phone: user.phone
            },
            accountInfo: {
                accountNumber: user.accountNumber,
                accountType: user.accountType,
                balance: user.balance,
                status: 'Active',
                openedOn: user.createdAt
            }
        });
    } catch (err) {
        console.error('Account details error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};
