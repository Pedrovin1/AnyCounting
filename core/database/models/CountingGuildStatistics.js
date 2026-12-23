"use strict";

import { Sequelize, DataTypes } from 'sequelize';

import { GetDatabaseAccessInstance } from './../db_index.js';
// import { CountingSession } from './CountingSession.js';

const sequelize = GetDatabaseAccessInstance();

export class CountingGuildStatistics extends Sequelize.Model{}

CountingGuildStatistics.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        //--------------------------------
        guild_id:{
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        sessions_played_amount:{
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        // <<db_manager HasOne()>>
        // best_session_id:{
        //     type: DataTypes.INTEGER,
        //     allowNull: true,
        //     references: {
        //         model: CountingSession,
        //         key: 'id',
        //     }
        // }


    },

    {
        sequelize,
        modelName: 'CountingGuildStatistics',
        freezeTableName: true,
        timestamps: false,
    }
);