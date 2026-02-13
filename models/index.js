const sequelize = require('../config/database');
const User = require('./User');
const Currency = require('./Currency');
const Wallet = require('./Wallet');
const Ad = require('./Ad');
const Transfer = require('./Transfer');

// ─── Associations ────────────────────────────────────────

// User has many Wallets
User.hasMany(Wallet, { foreignKey: 'userId', as: 'wallets' });
Wallet.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User has many Ads
User.hasMany(Ad, { foreignKey: 'userId', as: 'ads' });
Ad.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User has many Transfers (as sender and receiver)
User.hasMany(Transfer, { foreignKey: 'senderId', as: 'sentTransfers' });
Transfer.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

User.hasMany(Transfer, { foreignKey: 'receiverId', as: 'receivedTransfers' });
Transfer.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// Currency has many Wallets
Currency.hasMany(Wallet, { foreignKey: 'currencyId', as: 'wallets' });
Wallet.belongsTo(Currency, { foreignKey: 'currencyId', as: 'currency' });

// Currency has many Ads
Currency.hasMany(Ad, { foreignKey: 'currencyId', as: 'ads' });
Ad.belongsTo(Currency, { foreignKey: 'currencyId', as: 'currency' });

// Currency has many Transfers
Currency.hasMany(Transfer, { foreignKey: 'currencyId', as: 'transfers' });
Transfer.belongsTo(Currency, { foreignKey: 'currencyId', as: 'currency' });

module.exports = {
    sequelize,
    User,
    Currency,
    Wallet,
    Ad,
    Transfer,
};
