"use strict";

export class GameAlreadyActiveError extends Error{
    constructor(base, current_number){
        super(`There's already an active counting session in this server!\n- Base [${base}]\n- Current Number [${current_number}]`);
    }
}

export class UnactiveSessionCountError extends Error{
    constructor(message = `Currently there are no counting sessions happening!\nYou can start one by sending a **/start** command`){
        super(message);
    }
}

export class MessageNumberNotParseableError extends Error{
    constructor(message){
        super(message);
    }
}