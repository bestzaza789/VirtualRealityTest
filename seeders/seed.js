const { sequelize, User, Currency, Wallet } = require('../models');

async function seed() {
    try {
        // Sync all models (create tables if not exist)
        await sequelize.sync({ force: true });
        console.log('✅ Database synced (tables recreated)');

        // ─── Seed Users ──────────────────────────────────────
        const users = await User.bulkCreate([
            { name: 'Alice', email: 'alice@example.com', password: 'hashed_password_1' },
            { name: 'Bob', email: 'bob@example.com', password: 'hashed_password_2' },
            { name: 'Charlie', email: 'charlie@example.com', password: 'hashed_password_3' },
        ]);
        console.log(`✅ Seeded ${users.length} users`);

        // ─── Seed Currencies ─────────────────────────────────
        const currencies = await Currency.bulkCreate([
            { code: 'BTC', name: 'Bitcoin', type: 'crypto' },
            { code: 'ETH', name: 'Ethereum', type: 'crypto' },
            { code: 'XRP', name: 'Ripple', type: 'crypto' },
            { code: 'DOGE', name: 'Dogecoin', type: 'crypto' },
            { code: 'THB', name: 'Thai Baht', type: 'fiat' },
            { code: 'USD', name: 'US Dollar', type: 'fiat' },
        ]);
        console.log(`✅ Seeded ${currencies.length} currencies`);

        // ─── Seed Wallets (one per user per currency) ────────
        const walletData = [];
        for (const user of users) {
            for (const currency of currencies) {
                walletData.push({
                    userId: user.id,
                    currencyId: currency.id,
                    balance: currency.type === 'fiat' ? 100000.0 : 1.0,
                });
            }
        }
        const wallets = await Wallet.bulkCreate(walletData);
        console.log(`✅ Seeded ${wallets.length} wallets`);

        console.log('\n🎉 Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
