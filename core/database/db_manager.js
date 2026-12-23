"use strict";

import { CountingSession } from './models/CountingSession.js';
import { CountingGuildStatistics } from './models/CountingGuildStatistics.js'
import { GetDatabaseAccessInstance } from './db_index.js'

let db_access = GetDatabaseAccessInstance();

export async function DatabaseSetup() {

    CountingSession.hasOne(CountingGuildStatistics,
        {
            foreignKey:{
                name: 'best_session_id',
                allowNull: true,
            }
        }
    );
    CountingGuildStatistics.belongsTo(CountingSession,
        {
            foreignKey:{
                name: 'best_session_id',
                allowNull: true,
            }
        }
    );

    await CountingSession.sync();
    await CountingGuildStatistics.sync();
}

export async function DB_GetActiveCountingSession(guild_id, channel_id)
{
    return await CountingSession.findOne({ where: {
                                            guild_id: guild_id.toString(), 
                                            channel_id: channel_id.toString(),
                                            active: true
                                        } });
}

export async function DB_CreateCountingSession(guild_id, channel_id, number_base, message_id, started_at)
{
    const session = CountingSession.build({
        guild_id: guild_id, 
        channel_id: channel_id, 
        number_base: number_base, 
        last_processed_message_id: message_id,
        started_at: started_at});

    await session.save();
    
    return session;
}

export async function DB_CreateGuildStatisticsIfNotExists(guild_id)
{
    const [guild_stats, _] = await CountingGuildStatistics.findOrCreate({
            where: { guild_id: guild_id }
        });
    
    return guild_stats;
}

export async function DB_CountActiveSessions(guild_id)
{
    const query = await CountingSession.findAll({
        where: { guild_id: guild_id, active: true },
        attributes: [ [db_access.fn('COUNT', db_access.col('id')), 'sessions_amount'] ]
    });

    return query[0].dataValues.sessions_amount;
}

export async function DB_GetGuildStatistics(guild_id, eager_loaded=false)
{
    if(eager_loaded)
    {
        return (await CountingGuildStatistics.findOne(
                    {    
                        where: { guild_id: guild_id },
                        include:{
                            model: CountingSession
                        }
                    }));
    }

    return (await CountingGuildStatistics.findOne( { where: {guild_id: guild_id} } ));
}