import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './errors.js'

// TODO: to use a Database
let counting_sessions = {}

export function StartGame(guild_id, number_base = 10)
{
    if(counting_sessions[guild_id] && counting_sessions[guild_id].active == true)
    {
        let base = counting_sessions[guild_id].number_base
        let current_number = counting_sessions[guild_id].current_as_base_value
        throw new GameAlreadyActiveError(
            `There's already an active counting session in this server! \n
            - Base [${base}] \n 
            - Current Number [${current_number}]`);
    }

    counting_sessions[guild_id] = {
        number_base: number_base,
        current_as_decimal_value: 0,
        current_as_base_value: "0",
        active: true,
        last_counting_player_id: null
    }

    return true
}

export function NextCount(guild_id, member_id, member_message)
{
    succesful_count = false;

    if(counting_sessions[guild_id] == null || counting_sessions[guild_id].active == false)
    {
        throw UnactiveSessionCountError(
                `
                    Currently there are no counting sessions happening!\n
                    You can start the game by sending a /start command
                `
        );
    }

    parsed_to_decimal = ParseValue(member_message, counting_sessions[guild_id].number_base)
    if(!parsed_to_decimal)
    {
        throw MessageNumberNotParseableError();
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
    parsed_decimal_number = parseInt(number_message, number_base);

    return parsed_decimal_number;
}