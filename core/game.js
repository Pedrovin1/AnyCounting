// TODO: to use a Database
counting_sessions = {}

export function StartGame(guild_id, number_base = 10)
{
    if(counting_sessions[guild_id].active == true)
    {
        base = counting_sessions[guild_id].number_base
        current_number = counting_sessions[guild_id].current_as_base_value
        throw Error(`There's already an active counting session in this server | Base [${base}] \n Current Number [${current_number}]`)
    }

    counting_sessions[guild_id] = {
        number_base: number_base,
        current_as_decimal_value: 0,
        current_as_base_value: "0",
        active: true,
        last_counting_player_id: null
    }
}