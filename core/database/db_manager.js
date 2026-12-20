const { Sequelize } = require('sequelize');

import { CountingSession } from './models/CountingSession';

export const db_access = new Sequelize('sqlite::memory:');

// const db_access = new Sequelize({
//   dialect: 'sqlite',
//   storage: './database.db'
// });

CountingSession.sync();

export async function DB_GetCountingSession(guild_id, channel_id)
{
    if(!channel_id)
    {
        return await CountingSession.findOne({ where: {
                                            guild_id: guild_id.toString()
                                        } });
    }

    return await CountingSession.findOne({ where: {
                                            guild_id: guild_id.toString(), 
                                            channel_id: channel_id.toString()
                                        } });
}

export async function DB_CreateCountingSession(guild_id, channel_id, number_base, message_id)
{
    const session = CountingSession.build({
        guild_id: guild_id, 
        channel_id: channel_id, 
        number_base: number_base, 
        last_processed_message_id: message_id});

    await session.save();
    
    return;
}