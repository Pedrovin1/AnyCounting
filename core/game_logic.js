import { UnactiveSessionCountError, MessageNumberNotParseableError } from './errors.js'
import { CreateCountingSession, CloseAndArchiveSession } from './sessions_manager.js'
import { DB_GetCountingSession } from './database/db_manager.js';

// TODO: to use a Database
// SQL DB
// Redis DB
// let running_counting_sessions = []

export async function VerifyNumberCount_Work(member_message)
{
    const session = await DB_GetCountingSession(member_message.guildId.toString(), member_message.channelId.toString());
    if(!session || session.active == false)
    {
        throw new UnactiveSessionCountError();
    }

    return NextCountCheck(session, member_message)
}

export async function StartGame(guild_id, channel_id, message_id, number_base = 10)
{
    await CreateCountingSession(guild_id.toString(), channel_id.toString(), number_base, message_id.toString());
    return true;
}

async function NextCountCheck(counting_session, member_message)
{
    //Maybe add more string sanitizing that tries more inteligently to extract a number from the message
    //Like everything before first white_space
    let parsed_to_decimal = ParseValue(member_message.content, counting_session.number_base)
    if(!parsed_to_decimal)
    {
        throw new MessageNumberNotParseableError();
    }

    counting_session.last_counting_player_id = member_message.author.id.toString();
    counting_session.last_counting_player_name = member_message.member.displayName;

    let succesful_count;
    if(parsed_to_decimal === counting_session.current_as_decimal_value + 1)
    {
        counting_session.current_as_decimal_value = parsed_to_decimal;
        counting_session.current_as_base_value = member_message.content.trim(); //then add the sanitized string here
        await counting_session.save();

        succesful_count = true;
    }else{
        CloseAndArchiveSession(counting_session.guild_id, counting_session.channel_id)
        await counting_session.save()

        succesful_count = false;
    }

    return succesful_count;
}

function ParseValue(number_message, number_base) //up to 36 using the DEFAULT chars
{
    number_message = number_message.trim();
    let parsed_decimal_number = parseInt(number_message, number_base);

    return parsed_decimal_number;
}