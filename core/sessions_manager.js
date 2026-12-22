import { GameAlreadyActiveError, UnactiveSessionCountError } from './errors.js'
import { DB_GetActiveCountingSession, DB_CreateCountingSession, 
         DB_CreateGuildStatisticsIfNotExists, DB_GetGuildStatistics, DB_CountActiveSessions } from './database/db_manager.js';

import { GetDatabaseAccessInstance } from './database/db_index.js';
import { Sequelize } from 'sequelize';

const db_access = GetDatabaseAccessInstance();

export async function CreateCountingSession(guild_id, channel_id, number_base, trigger_message_id)
{
    //Maybe add a configurable limit of Sessions per server
    const session = await DB_GetActiveCountingSession(guild_id, channel_id)
    
    if(session)
    {
        const session_base = session.number_base;
        const session_current_count = session.current_as_base_value;
        throw GameAlreadyActiveError(session_base, session_current_count);
    }

    let session_created = await DB_CreateCountingSession(guild_id, channel_id, number_base, trigger_message_id, db_access.fn('datetime', 'now'));
    let guild_stats = await DB_CreateGuildStatisticsIfNotExists(guild_id);
    //This raw string bothers me, need to make a string consts thing
    await guild_stats.increment('sessions_played_amount', { by:1 });

    return session_created;
}

export async function CloseAndArchiveSession(guild_id, channel_id)
{
    const session = await DB_GetActiveCountingSession(guild_id, channel_id);
    if(!session){ return; }

    const guild_stats = await DB_GetGuildStatistics(guild_id, true);
    if(!guild_stats.best_session_id 
        || session.current_as_decimal_value > guild_stats.CountingSession.current_as_decimal_value)
    {
        guild_stats.set({
            best_session_id: session.id
        });

        await guild_stats.save();
    }

    session.set({
            active: false,
            finished_at: db_access.fn('datetime', 'now')
        });
    
    await session.save();
}

export async function GetServerStatus(guild_id)
{
    const guild_stats = await DB_GetGuildStatistics(guild_id.toString(), true);
    const active_sessions_amount = await DB_CountActiveSessions(guild_id.toString());

    return (`\\- \\- \\- \\- \\- **Server Overview** - - - - -\n` + 
    `- Currently Active Sessions: ${active_sessions_amount}\n` + 
    `- Played Sessions Total: ${guild_stats.sessions_played_amount}\n` +
    `\\- \\- \\- **Best Counting Streak** - - -\n` +
    `- Score: ${guild_stats.CountingSession.current_as_base_value}\n ` +
    `- Number Base: ${guild_stats.CountingSession.number_base}`);
}

export async function GetSessionStatus(guild_id, channel_id)
{
    const session = await DB_GetActiveCountingSession(guild_id.toString(), channel_id.toString())
 
    if(!session){
        return (new UnactiveSessionCountError()).message;
    }

    const base           = session.number_base;
    const current_number = session.current_as_base_value
    const last_user      = session.last_counting_player_name;

    return `**\\- \\- \\- \\- \\- Session Summary - - - - -**\n- Number Base [${base}]\n- Current Number [${current_number}]\n- Last Counting User [${last_user}]`
}