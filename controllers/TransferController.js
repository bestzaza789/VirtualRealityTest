const { Transfer, Wallet, User, Currency, sequelize } = require('../models');

// POST /api/transfers/internal — Transfer coins between users on-platform
const internalTransfer = async (req, res) => {
    // Use a transaction to ensure atomicity (both wallets update or neither does)
    const t = await sequelize.transaction();

    try {
        const { senderId, receiverId, currencyId, amount } = req.body;

        // ─── Validate required fields ────────────────────────
        if (!senderId || !receiverId || !currencyId || !amount) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: senderId, receiverId, currencyId, amount',
            });
        }

        if (senderId === receiverId) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cannot transfer to yourself',
            });
        }

        const transferAmount = parseFloat(amount);
        if (isNaN(transferAmount) || transferAmount <= 0) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: 'Amount must be a positive number',
            });
        }

        // ─── Verify users exist ──────────────────────────────
        const sender = await User.findByPk(senderId);
        if (!sender) {
            await t.rollback();
            return res.status(404).json({ success: false, message: 'Sender not found' });
        }

        const receiver = await User.findByPk(receiverId);
        if (!receiver) {
            await t.rollback();
            return res.status(404).json({ success: false, message: 'Receiver not found' });
        }

        // ─── Verify currency exists ──────────────────────────
        const currency = await Currency.findByPk(currencyId);
        if (!currency) {
            await t.rollback();
            return res.status(404).json({ success: false, message: 'Currency not found' });
        }

        // ─── Find sender's wallet ────────────────────────────
        const senderWallet = await Wallet.findOne({
            where: { userId: senderId, currencyId },
            lock: t.LOCK.UPDATE,
            transaction: t,
        });

        if (!senderWallet) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: `Sender does not have a ${currency.code} wallet`,
            });
        }

        // ─── Check sufficient balance ────────────────────────
        const senderBalance = parseFloat(senderWallet.balance);
        if (senderBalance < transferAmount) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: `Insufficient balance. Available: ${senderBalance} ${currency.code}`,
            });
        }

        // ─── Find or create receiver's wallet ────────────────
        let [receiverWallet] = await Wallet.findOrCreate({
            where: { userId: receiverId, currencyId },
            defaults: { balance: 0 },
            lock: t.LOCK.UPDATE,
            transaction: t,
        });

        // ─── Update balances ─────────────────────────────────
        await senderWallet.update(
            { balance: senderBalance - transferAmount },
            { transaction: t }
        );

        const receiverBalance = parseFloat(receiverWallet.balance);
        await receiverWallet.update(
            { balance: receiverBalance + transferAmount },
            { transaction: t }
        );

        // ─── Create transfer record ──────────────────────────
        const transfer = await Transfer.create(
            {
                senderId,
                receiverId,
                currencyId,
                amount: transferAmount,
                type: 'internal',
            },
            { transaction: t }
        );

        // ─── Commit transaction ──────────────────────────────
        await t.commit();

        return res.status(201).json({
            success: true,
            message: `Successfully transferred ${transferAmount} ${currency.code} from ${sender.name} to ${receiver.name}`,
            data: {
                transfer,
                senderNewBalance: senderBalance - transferAmount,
                receiverNewBalance: receiverBalance + transferAmount,
            },
        });
    } catch (error) {
        await t.rollback();
        console.error('internalTransfer error:', error);
        return res.status(500).json({
            success: false,
            message: 'Transfer failed',
            error: error.message,
        });
    }
};

module.exports = { internalTransfer };
