import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './errors.js'

// TODO: to use a Database
// SQL DB
let counting_sessions = {}
// Redis DB
let running_counting_sessions = []


export function StartGame(guild_id, channel_id, message_id, number_base = 10)
{
    if(counting_sessions[guild_id] && counting_sessions[guild_id].active == true)
    {
        let base = counting_sessions[guild_id].number_base
        let current_number = counting_sessions[guild_id].current_as_base_value
        throw new GameAlreadyActiveError(
            `There's already an active counting session in this server!\n- Base [${base}]\n- Current Number [${current_number}]`);
    }

    counting_sessions[guild_id] = {
        channel_id: channel_id,

        number_base: number_base,
        current_as_decimal_value: 0,
        current_as_base_value: "0",

        active: true,
        sleeping: false,
        last_counting_player_id: null,
        last_processed_message_id: message_id
    }

    running_counting_sessions.push(counting_sessions[guild_id])

    return true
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