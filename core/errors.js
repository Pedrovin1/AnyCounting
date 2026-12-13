export class GameAlreadyActiveError extends Error{
    constructor(message){
        super(message);
    }
}