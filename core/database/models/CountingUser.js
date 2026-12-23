"use strict";

import { Sequelize, DataTypes } from 'sequelize';

import { GetDatabaseAccessInstance } from './../db_index.js';

const sequelize = GetDatabaseAccessInstance();

export class CountingUser extends Sequelize.Model{}

CountingUser.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        //--------------------------------
        user_discord_id:{
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        numbers_counted_amount_global:{
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        
        //Best to Make a COUNT evey /status me command 
        // sessions_participated_amount:{
        //     type: DataTypes.INTEGER,
        //     allowNull: false,
        //     defaultValue: 0
        // },
    },

    {
        sequelize,
        modelName: 'CountingUser',
        freezeTableName: true,
        timestamps: false,
    }
);