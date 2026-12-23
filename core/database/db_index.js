"use strict";

import 'dotenv/config';
import { Sequelize } from 'sequelize';

// const db_access = new Sequelize('sqlite::memory:');

const db_access = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DATABASE_PATH
});

export function GetDatabaseAccessInstance(){
    return db_access;
}