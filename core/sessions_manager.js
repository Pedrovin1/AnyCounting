import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './errors.js'

class CountingSession {
    constructor(guild_id, channel_id, number_base, message_id){
        this.guild_id                 = guild_id;
        this.channel_id               = channel_id;
        this.number_base              = number_base;
        this.current_as_decimal_value = 0;
        this.current_as_base_value    = "0";
        this.active                   = true;
        this.sleeping                 = false;
        this.last_counting_player_id  = null;
        this.last_counting_player_name= null;
        this.last_processed_message_id= message_id;
        this.started_at               = Date.now();
        this.finished_at              = null;
    }
}

let counting_sessions = {} //guildId: channelId: Current session of that channel
let counting_sessions_history = {} //guildId: ArrayOfSessions of that channel

export function CreateCountingSession(guild_id, channel_id, number_base, trigger_message_id)
{
    //Maybe add a configurable limit of Sessions per server
    if(!counting_sessions[guild_id]){ counting_sessions[guild_id] = {}; counting_sessions_history[guild_id] = []}

    if(SessionExistsAndIsActive(guild_id, channel_id))
    {
        const session_base = counting_sessions[guild_id][channel_id].number_base;
        const session_current_count = counting_sessions[guild_id][channel_id].current_as_base_value;
        throw GameAlreadyActiveError(session_base, session_current_count);
    }
    
    let session = new CountingSession(guild_id, channel_id, number_base, trigger_message_id);
    counting_sessions[guild_id][channel_id] = session
    return session;
}

export function GetSession(guild_id, channel_id){
    if(counting_sessions[guild_id]){
        return counting_sessions[guild_id][channel_id];
    }
    return null;
}

export function CloseAndArchiveSession(guild_id, channel_id)
{
    const session = GetSession(guild_id, channel_id);
    if(!session){ return; }

    session.active = false;
    session.finished_at = Date.now();

    counting_sessions_history[guild_id].push(session);
    delete counting_sessions[guild_id][channel_id];
}

export function GetServerStatus(slash_message)
{
    throw Error('Not Implemented yet GetServerStatus');
}

export function GetSessionStatus(guild_id, channel_id)
{
    if(!(counting_sessions[guild_id] && SessionExistsAndIsActive(guild_id, channel_id))){
        return (new UnactiveSessionCountError()).message;
    }

    const session = GetSession(guild_id, channel_id)
    const base           = session.number_base;
    const current_number = session.current_as_base_value
    const last_user      = session.last_counting_player_name;

    return `**\\- \\- \\- \\- \\- Session Summary - - - - -**\n- Number Base [${base}]\n- Current Number [${current_number}]\n- Last Counting User [${last_user}]`
}


function SessionExistsAndIsActive(guild_id, channel_id){
    return (counting_sessions[guild_id][channel_id] && counting_sessions[guild_id][channel_id].active == true)
}