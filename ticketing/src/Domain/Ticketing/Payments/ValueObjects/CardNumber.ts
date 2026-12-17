// validated card number VO (digits-only, length constraints).
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidCardNumberException } from '../PaymentExceptions.ts';

export class CardNumber extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): CardNumber {
        const cardNumber = new CardNumber(value);
        cardNumber.validate();
        return cardNumber;
    }

    protected validate(): void {
        // Regex die checkt of de string uit exact 12 tot 19 cijfers (0-9) bestaat
        const isValid = /^\d{12,19}$/.test(this._value);
        
        if (!isValid) {
            throw new InvalidCardNumberException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CardNumber)) {
            return false;
        }
        return this._value === other._value;
    }
}