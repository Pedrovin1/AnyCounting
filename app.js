import { Client, GatewayIntentBits, Events } from 'discord.js';

import 'dotenv/config';
import express from 'express';
import {
  ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import { DiscordRequest } from './utils.js';

import { StartGame, VerifyNumberCount, NextCount } from './core/game.js';
import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './core/errors.js'

const BASE_DISCORD_URL = "https://discord.com/api/v10";

// Create an express app
const app = express();
const PORT = process.env.PORT || 3000;


app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
    // Interaction id, type and data
    const { type, data } = req.body;

    if (type === InteractionType.PING) {
        return res.send({ type: InteractionResponseType.PONG });
    }


    if (type === InteractionType.APPLICATION_COMMAND) {
        const { name } = data;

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
                StartGame(req.body.guild_id, req.body.channel_id, req.body.id, number_base)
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

    if(name === 'n'){
        let succesful_count = false;
        let user_message = data.options[0].value;
        try{
            succesful_count = NextCount(req.body.guild_id, req.body.member.user.id, user_message)
        }catch(error){
            if (!(
              (error instanceof UnactiveSessionCountError)
              || (error instanceof MessageNumberNotParseableError)
            )) { console.log(error.message); return res.status(500) }

            // If not parseable, Ignore the message basically
            if (error instanceof MessageNumberNotParseableError) { return; }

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

        if(succesful_count){
            // const verify_emoji = encodeURIComponent("✅");
            // await fetch(`${BASE_DISCORD_URL}/channels/${req.body.channel_id}/messages/1582157913773056161/reactions/${verify_emoji}/@me`, {
            //     method:'PUT',
            //     headers: {
            //         Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            //         'Content-Length': '0',
            //         'User-Agent': 'DiscordBot (https://github.com/Pedrovin1/AnyCounting, 1.0.0)',
            //     },
            // });

                return res.send({
                  type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                  data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                      {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: '**'+user_message.trim()+'**' + '  :white_check_mark:'
                      }
                    ]
                  },
                });
        }else{
            //Temp message
            return res.send({
                  type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                  data: {
                    flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                    components: [
                      {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: ":x: Game Finished :x:"
                      }
                    ]
                  },
                });
        }

        

    }

      console.error(`unknown command: ${name}`);
      return res.status(400).json({ error: 'unknown command' });
    }

    });
   
app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});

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

    let success;
    try{
        success = await VerifyNumberCount(msg);  
    }catch(error){
        // if(error instanceof UnactiveSessionCountError || error instanceof MessageNumberNotParseableError){
        console.log(error)
        return; //ignore message for now
        // }
    }
    
    console.log(success);
    
    if(success){
        await msg.react('✅');
    }else{
        await msg.react('❌');
    }

});

websocket.on(Events.ClientReady, () => {
  console.log(`WebSocket Initilized;`);
});

websocket.login(process.env.DISCORD_TOKEN);