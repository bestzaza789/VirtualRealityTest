const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transfer = sequelize.define('Transfer', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    senderId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id',
        },
    },
    receiverId: {
        type: DataTypes.INTEGER,
        allowNull: true,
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
    amount: {
        type: DataTypes.DECIMAL(18, 8),
        allowNull: false,
    },
    type: {
        type: DataTypes.ENUM('internal', 'deposit', 'withdrawal'),
        allowNull: false,
    },
}, {
    tableName: 'transfers',
    timestamps: true,
});

module.exports = Transfer;
