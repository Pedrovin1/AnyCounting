export class GameAlreadyActiveError extends Error{
    constructor(message){
        super(message);
    }
}

export class UnactiveSessionCountError extends Error{
    constructor(message){
        super(message);
    }
}

export class MessageNumberNotParseableError extends Error{
    constructor(message){
        super(message);
    }
}