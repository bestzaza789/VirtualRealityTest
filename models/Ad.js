const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ad = sequelize.define('Ad', {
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
    type: {
        type: DataTypes.ENUM('buy', 'sell'),
        allowNull: false,
    },
    price: {
        type: DataTypes.DECIMAL(18, 8),
        allowNull: false,
    },
    amount: {
        type: DataTypes.DECIMAL(18, 8),
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('active', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'active',
    },
}, {
    tableName: 'ads',
    timestamps: true,
});

module.exports = Ad;
