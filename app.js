"use strict";

import { Client, GatewayIntentBits, Events } from 'discord.js';

import 'dotenv/config';
import express from 'express';
import {
//   ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';

import { DatabaseSetup } from './core/database/db_manager.js';
import { StartGame, VerifyNumberCount_Work } from './core/game_logic.js';
import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './core/errors.js'
import { GetSessionStatus, GetServerStatus } from './core/sessions_manager.js'
import { COMMAND_LIST_TEXT } from './commands.js'

const BASE_DISCORD_URL = "https://discord.com/api/v10";
const CREATE_MESSAGE_ENDPOINT_TEMPLATE = BASE_DISCORD_URL + '/channels/#/messages'

// Create an express app
const app = express();
const PORT = process.env.PORT || 3000;
//Initialize Database Objects and Procedures
await DatabaseSetup();

app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
    // Interaction id, type and data
    const { type, data } = req.body;

    if (type === InteractionType.PING) {
        return res.send({ type: InteractionResponseType.PONG });
    }

    if (type === InteractionType.APPLICATION_COMMAND) {
        const { name } = data;
        const { guild_id, channel_id } = req.body;
        if(name === 'commands')
        {
             return res.send({
                  type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                  data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                      {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: COMMAND_LIST_TEXT
                      }
                    ]
                  },
                });
        }
        // /START
        if (name === 'start') {
            const DEFAULT_NUMBER_BASE = 10
            let number_base = data.options ? parseInt(data.options[0].value) : DEFAULT_NUMBER_BASE

            if (!number_base || number_base < 2 || number_base > 36)
            {
                return res.send({
                  type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                  data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                      {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: "Choose a valid number base [2-36] "
                      }
                    ]
                  },
                });
            }

            try{
                await StartGame(guild_id, channel_id, req.body.id, number_base)
            }catch(error){
                //almost created a security breach :skull:
                if (!(error instanceof GameAlreadyActiveError)) { console.log(error.message); return res.status(500) }

                return res.send({
                  type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                  data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                      {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: error.message
                      }
                    ]
                  },
                });
            }

            return res.send({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: {
                flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                components: [
                    {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: `**\\- \\- \\- \\- \\- \\- \\- \\- Game Started - - - - - - - -**`
                    },
                ]
            },
            });
        }

        if (name === 'status')
        {
            const subcommand = data.options[0].name
            let status_text;
            switch(subcommand)
            {
                case 'server':
                    status_text = await GetServerStatus(guild_id);
                    break;
                    
                case 'session':
                    status_text = await GetSessionStatus(guild_id, channel_id);
                    break;

                default: 
                    return res.status(500);
            }

            return res.send({
                type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                    {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: status_text
                    }
                    ]
                },
            });
        }

      console.error(`unknown command: ${name}`);
      return res.status(400).json({ error: 'unknown command' });
    }

    });
   
app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});


// ==========================================================================================
// WebSocket to listen to Number Messages ===================================================
// ==========================================================================================

if(process.env.RUN_WEBSOCKET === 'true')
{
    const websocket = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
    });

    websocket.on(Events.MessageCreate, async (msg) => {
        if (msg.author.bot) return;

        let correct_count;
        try{
            correct_count = await VerifyNumberCount_Work(msg);  
        }catch(error){
            if(error instanceof UnactiveSessionCountError){
                //TODO: Generous Cooldown of message sending
                await fetch(CREATE_MESSAGE_ENDPOINT_TEMPLATE.replace('#', msg.channelId), {
                    method: 'POST',
                    headers: {
                        Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
                        'Content-Type': 'application/json',
                        'User-Agent': 'DiscordBot (https://github.com/Pedrovin1/AnyCounting, 1.0.0)',
                    },
                    body: JSON.stringify({content: error.message})
                })
                return;
            }
            if(error instanceof MessageNumberNotParseableError){
                return; //Ignore Message
            }
            
            console.log(error)
            return;
        }
            
        if(correct_count){
            await msg.react('✅');
        }else{
            await msg.react('❌');
        }
    });

    websocket.on(Events.ClientReady, () => {
    console.log(`WebSocket Initialized!`);
    });

    websocket.login(process.env.DISCORD_TOKEN);

}