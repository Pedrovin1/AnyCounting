export class GameAlreadyActiveError extends Error{
    constructor(message){
        super(message);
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