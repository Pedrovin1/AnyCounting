"use strict";

import 'dotenv/config';
import { InstallGlobalCommands } from './utils.js';

const START_GAME_COMMAND = {
  name: 'start',
  description: 'Start a Counting game session',
//   type: 1,
  options: [
    {
        name: "base",
        description: "(defaults to base 10) - decimal value of the number base being used",
        type: 3,
        required:false
    }
  ],
  integration_types: [0],
  contexts: [0],
};

const STATUS_COMMAND = {
    name: "status",
    description: "Get an Overview about the server or current session",
    options: [
        {name: 'server', description: "all sessions played in the server", type: 1},
        {name: 'session', description: "current session", type: 1},
    ],
    integration_types: [0],
    contexts: [0],
}

const COMMAND_LIST_COMMAND = {
    name: "commands",
    description: "Shows a list of all BOT commands",
    integration_types: [0],
    contexts: [0],
}

const ALL_COMMANDS = [START_GAME_COMMAND, STATUS_COMMAND, COMMAND_LIST_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);

export const COMMAND_LIST_TEXT = 
'---------------------------------------------------------\n' + 
`**START**\n` +
`- ${START_GAME_COMMAND.description}\n` +
`\\/${START_GAME_COMMAND.name} <${START_GAME_COMMAND.options[0].name}: number>\n\n` +

`**STATUS**\n` +
`- ${STATUS_COMMAND.description}\n` +
`\\/${STATUS_COMMAND.name} ${STATUS_COMMAND.options[0].name}\n` +
`\\/${STATUS_COMMAND.name} ${STATUS_COMMAND.options[1].name}\n\n` +

`**COMMAND LIST**\n` +
`- ${COMMAND_LIST_COMMAND.description}\n` +
`\\/${COMMAND_LIST_COMMAND.name}\n` +
'---------------------------------------------------------';
