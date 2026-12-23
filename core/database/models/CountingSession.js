"use strict";

import { Sequelize, DataTypes } from 'sequelize';

import { GetDatabaseAccessInstance } from './../db_index.js';

const sequelize = GetDatabaseAccessInstance();

export class CountingSession extends Sequelize.Model{}

CountingSession.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
        },
        //--------------------------------
        guild_id:{
            type: DataTypes.STRING,
            allowNull: false
        },
        channel_id:{
            type: DataTypes.STRING,
            allowNull: false,
        },

        number_base:{
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 10
        },
        current_as_decimal_value:{
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        current_as_base_value:{
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: "0"
        },

        active:{
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        sleeping:{
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },

        last_counting_player_id:{
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        last_counting_player_name:{
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        last_processed_message_id:{
            type: DataTypes.STRING,
            allowNull: false,
        },

        started_at:{
            type: DataTypes.DATE,
            allowNull: false,
        },
        finished_at:{
            type: DataTypes.DATE,
            allowNull: true,
        },

    },

    {
        sequelize,
        modelName: 'CountingSession',
        freezeTableName: true,
        timestamps: false,
    }
);