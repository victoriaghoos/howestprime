// validated 3-4 digit card security code VO.
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidCVVException } from '../PaymentExceptions.ts';

export class CVV extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): CVV {
        const cvv = new CVV(value);
        cvv.validate();
        return cvv;
    }

    protected validate(): void {
        // Regex checkt of de string uit exact 3 of 4 cijfers (0-9) bestaat
        const isValid = /^\d{3,4}$/.test(this._value);
        
        if (!isValid) {
            throw new InvalidCVVException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CVV)) {
            return false;
        }
        return this._value === other._value;
    }
}