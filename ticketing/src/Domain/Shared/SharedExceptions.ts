import { DomainException } from "./mod.ts"; 

export class InvalidMoneyException extends DomainException {
    constructor(amount: number) {
        super(`Money amount must be greater than or equal to 0. Received: ${amount}.`);
        this.name = "InvalidMoneyException";
    }
}