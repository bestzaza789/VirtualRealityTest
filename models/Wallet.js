const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Wallet = sequelize.define('Wallet', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
    },
    currencyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'currencies',
            key: 'id',
        },
    },
    balance: {
        type: DataTypes.DECIMAL(18, 8),
        allowNull: false,
        defaultValue: 0.0,
    },
}, {
    tableName: 'wallets',
    timestamps: true,
});

module.exports = Wallet;
