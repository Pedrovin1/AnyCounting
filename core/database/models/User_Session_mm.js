"use strict";

import { Sequelize, DataTypes } from 'sequelize';

import { GetDatabaseAccessInstance } from './../db_index.js';

const sequelize = GetDatabaseAccessInstance();

export class User_Session_mm extends Sequelize.Model{}

User_Session_mm.init(
    {
        //CountingUser.belongsToMany(CountingSession, {through: User_Session_mm})
        //CountingSession.belongsToMany(CountingUser, {through: User_Session_mm})
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        last_counted_number_as_base:{
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: "-1"
        },
        counted_numbers_amount:{
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        
    },

    {
        sequelize,
        modelName: 'User_Session_mm',
        freezeTableName: true,
        timestamps: false,
    }
);