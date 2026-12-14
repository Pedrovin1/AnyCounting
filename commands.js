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

const COUNT_NEXT_COMMAND = {
  name: 'n',
  description: 'Say the next number',
//   type: 1,
  options: [
    {
        name: "number",
        description: "next number of the current sequence",
        type: 3,
        required:true
    }
  ],
//   integration_types: [0],
//   contexts: [0],
};

const ALL_COMMANDS = [START_GAME_COMMAND, COUNT_NEXT_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);
