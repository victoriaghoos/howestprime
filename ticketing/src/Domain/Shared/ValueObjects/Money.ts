// immutable monetary value with validation and value-based equality
import { DomainException, ValueObject } from '@/Domain/Shared/mod.ts';

export class InvalidMoneyException extends DomainException {
    constructor(amount: number) {
        super(`Money amount must be greater than or equal to 0. Received: ${amount}.`);
        this.name = "InvalidMoneyException";
    }
}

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

    multiply(factor: number): Money {
        return Money.create(this._amount * factor);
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