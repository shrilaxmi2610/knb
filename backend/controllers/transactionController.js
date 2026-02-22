const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Get transactions with optional month/year filter
exports.getTransactions = async (req, res) => {
    try {
        const { month, year } = req.query;
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        let query = { userId: user._id };

        // Apply date filters if provided
        if (month && year) {
            const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
            const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
            query.date = { $gte: startDate, $lte: endDate };
        } else if (year) {
            const startDate = new Date(parseInt(year), 0, 1);
            const endDate = new Date(parseInt(year), 11, 31, 23, 59, 59);
            query.date = { $gte: startDate, $lte: endDate };
        }

        const transactions = await Transaction.find(query).sort({ date: -1 });

        // Compute summary
        let totalCredits = 0;
        let totalDebits = 0;
        transactions.forEach(t => {
            if (t.type === 'credit') totalCredits += t.amount;
            else totalDebits += t.amount;
        });

        res.json({
            transactions,
            summary: {
                totalCredits,
                totalDebits,
                netChange: totalCredits - totalDebits
            }
        });
    } catch (err) {
        console.error('Get transactions error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Transfer funds
exports.transferFunds = async (req, res) => {
    try {
        const { recipientAccountNumber, amount, description, password } = req.body;

        // Validate amount
        const transferAmount = parseFloat(amount);
        if (!transferAmount || transferAmount <= 0) {
            return res.status(400).json({ message: 'Invalid transfer amount' });
        }

        // Get sender
        const sender = await User.findById(req.user.id);
        if (!sender) {
            return res.status(404).json({ message: 'Sender not found' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, sender.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid password. Transfer cancelled.' });
        }

        // Cannot send to self
        if (sender.accountNumber === recipientAccountNumber) {
            return res.status(400).json({ message: 'Cannot transfer to your own account' });
        }

        // Check balance
        if (sender.balance < transferAmount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // Find recipient
        const recipient = await User.findOne({ accountNumber: recipientAccountNumber });
        if (!recipient) {
            return res.status(404).json({ message: 'Recipient account not found' });
        }

        // Update balances
        sender.balance -= transferAmount;
        recipient.balance += transferAmount;

        await sender.save();
        await recipient.save();

        // Create transaction records
        const debitTransaction = new Transaction({
            fromAccount: sender.accountNumber,
            toAccount: recipient.accountNumber,
            amount: transferAmount,
            type: 'debit',
            description: description || 'Fund Transfer',
            userId: sender._id
        });

        const creditTransaction = new Transaction({
            fromAccount: sender.accountNumber,
            toAccount: recipient.accountNumber,
            amount: transferAmount,
            type: 'credit',
            description: description || 'Fund Transfer',
            userId: recipient._id
        });

        await debitTransaction.save();
        await creditTransaction.save();

        res.json({
            message: 'Transfer successful',
            newBalance: sender.balance,
            transaction: {
                to: recipient.accountNumber,
                amount: transferAmount,
                description: description || 'Fund Transfer',
                date: debitTransaction.date
            }
        });
    } catch (err) {
        console.error('Transfer error:', err);
        res.status(500).json({ message: 'Server error during transfer' });
    }
};
