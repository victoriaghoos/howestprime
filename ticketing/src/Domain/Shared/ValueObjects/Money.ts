import { ValueObject } from "../ValueObject.ts"; 
import { InvalidMoneyException } from "../SharedExceptions.ts"; 

export class Money extends ValueObject {
    private readonly _amount: number;

    private constructor(amount: number) {
        super();
        this._amount = amount;
    }

    static create(amount: number): Money {
        const money = new Money(amount);
        money.validate();
        return money;
    }

    protected validate(): void {
        if (!Number.isFinite(this._amount) || this._amount < 0) {
            throw new InvalidMoneyException(this._amount);
        }
    }

    get value(): number {
        return this._amount;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof Money)) {
            return false;
        }
        return this._amount === other._amount;
    }

    override toString(): string {
        return this._amount.toFixed(2); 
    }
}