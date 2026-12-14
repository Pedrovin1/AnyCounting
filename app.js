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

import { StartGame, NextCount } from './core/game.js';
import { GameAlreadyActiveError, UnactiveSessionCountError, MessageNumberNotParseableError } from './core/errors.js'


// Create an express app
const app = express();
const PORT = process.env.PORT || 3000;


app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
    // Interaction id, type and data
    const { id, type, data } = req.body;

    if (type === InteractionType.PING) {
        return res.send({ type: InteractionResponseType.PONG });
    }


    if (type === InteractionType.APPLICATION_COMMAND) {
        const { name } = data;

        if (name === 'test') {
          // Send a message into the channel where command was triggered from
          return res.send({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: {
              flags: InteractionResponseFlags.IS_COMPONENTS_V2,
              components: [
                {
                  type: MessageComponentTypes.TEXT_DISPLAY,
                  content: `hello world`
                }
              ]
            },
          });
        }

        if (name === 'start') {

            try{
              //Currently only base 10
                StartGame(req.body.guild_id)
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
                content: `- - - Game Started - - -`
                // content: `Game started at server ${req.body.guild_id}`
              }
            ]
          },
        });
      }

    if(name === 'n'){
        try{
            NextCount(req.body.guild_id, req.body.member.user.id, #)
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

        

    }

      console.error(`unknown command: ${name}`);
      return res.status(400).json({ error: 'unknown command' });
    }

    });

   
app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
