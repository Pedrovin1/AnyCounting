import { GameAlreadyActiveError, UnactiveSessionCountError } from './errors.js'
import { DB_GetCountingSession, DB_CreateCountingSession } from './database/db_manager.js';

import { GetDatabaseAccessInstance } from './database/db_index.js';

const db_access = GetDatabaseAccessInstance();

export async function CreateCountingSession(guild_id, channel_id, number_base, trigger_message_id)
{
    //Maybe add a configurable limit of Sessions per server
    const session = await DB_GetCountingSession(guild_id, channel_id)
    
    if(await SessionExistsAndIsActive(session))
    {
        const session_base = session.number_base;
        const session_current_count = session.current_as_base_value;
        throw GameAlreadyActiveError(session_base, session_current_count);
    }
    
    let session_to_create = DB_CreateCountingSession(guild_id, channel_id, number_base, trigger_message_id);
    return session_to_create;
}

export async function CloseAndArchiveSession(guild_id, channel_id)
{
    const session = await DB_GetCountingSession(guild_id, channel_id);
    if(!session){ return; }

    session.set({
            active: false,
            finished_at: db_access.fn('datetime', 'now') //may not work! //yeah it indeed didnt work
        });
    
    await session.save();
}

// export function GetServerStatus(slash_message)
// {
//     throw Error('Not Implemented yet GetServerStatus');
// }

export async function GetSessionStatus(guild_id, channel_id)
{
    const session = await DB_GetCountingSession(guild_id.toString(), channel_id.toString())
 
    if(!(session && SessionExistsAndIsActive(session))){
        return (new UnactiveSessionCountError()).message;
    }

    const base           = session.number_base;
    const current_number = session.current_as_base_value
    const last_user      = session.last_counting_player_name;

    return `**\\- \\- \\- \\- \\- Session Summary - - - - -**\n- Number Base [${base}]\n- Current Number [${current_number}]\n- Last Counting User [${last_user}]`
}


async function SessionExistsAndIsActive(session){
    return (session && session.active === true)
}