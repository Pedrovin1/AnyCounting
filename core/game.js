import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './errors.js'

// TODO: to use a Database
// SQL DB
let counting_sessions = {}
// Redis DB
// let running_counting_sessions = []

export async function VerifyNumberCount(member_message)
{
    const session = counting_sessions[member_message.channelId]
    if(!session || session.active == false)
    {
        throw new UnactiveSessionCountError();
    }

    const success = NextCountCheck(session, member_message)
    session.active = success
    return success

    // for(let i = running_counting_sessions.length-1; i >= 0; i--)
    // {
    //     //get message history after last processed message
    //     //do the normal number checking routine
    //     /*

    //     const success = NextCountCheck(session, message)
    //     if(success == false)
    //     {
    //         session.active = false;
    //         running_counting_sessions.splice(i, 1);
    //     }
        
    //     */
    //     //if wrong remove from the list
    //     //if correct keep in the list
        
    // }
}

export function StartGame(guild_id, channel_id, message_id, number_base = 10)
{
    if(counting_sessions[channel_id] && counting_sessions[channel_id].active == true)
    {
        let base = counting_sessions[channel_id].number_base
        let current_number = counting_sessions[channel_id].current_as_base_value
        throw new GameAlreadyActiveError(
            `There's already an active counting session in this server!\n- Base [${base}]\n- Current Number [${current_number}]`);
    }

    counting_sessions[channel_id] = {
        'channel_id': channel_id,

        'number_base': number_base,
        'current_as_decimal_value': 0,
        'current_as_base_value': "0",

        'active': true,
        'sleeping': false,
        'last_counting_player_id': null,
        'last_processed_message_id': message_id
    }

    // running_counting_sessions.push(counting_sessions[channel_id])

    return true
}

function NextCountCheck(counting_session, member_message)
{
    let parsed_to_decimal = ParseValue(member_message.content, counting_session.number_base)
    if(!parsed_to_decimal)
    {
        throw new MessageNumberNotParseableError();
    }

    counting_session.last_counting_player_id = member_message.author.id;

    let succesful_count;
    if(parsed_to_decimal === counting_session.current_as_decimal_value + 1)
    {
        counting_session.current_as_decimal_value = parsed_to_decimal;
        counting_session.current_as_base_value = member_message.content.trim();

        succesful_count = true;
    }else{
        counting_session.active = false;
        succesful_count = false;
    }

    return succesful_count;
}


export function NextCount(guild_id, member_id, member_message)
{
    let succesful_count;

    if(counting_sessions[guild_id] == null || counting_sessions[guild_id].active == false)
    {
        throw new UnactiveSessionCountError(
            `Currently there are no counting sessions happening!\nYou can start one by sending a **/start** command`
        );
    }

    let parsed_to_decimal = ParseValue(member_message, counting_sessions[guild_id].number_base)
    if(!parsed_to_decimal)
    {
        throw new MessageNumberNotParseableError();
    }

    counting_sessions[guild_id].last_counting_player_id = member_id;
    if(parsed_to_decimal === counting_sessions[guild_id].current_as_decimal_value + 1)
    {
        counting_sessions[guild_id].current_as_decimal_value = parsed_to_decimal;
        counting_sessions[guild_id].current_as_base_value = member_message.trim();

        succesful_count = true;
    }else{
        counting_sessions[guild_id].active = false;

        succesful_count = false;
    }

    return succesful_count;
}

function ParseValue(number_message, number_base)
{
    number_message = number_message.trim();
    let parsed_decimal_number = parseInt(number_message, number_base);

    return parsed_decimal_number;
}