// validated card expiry VO (MM/YY or MM/YYYY).
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidExpiryDateException } from '../PaymentExceptions.ts';

export class ExpiryDate extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): ExpiryDate {
        const expiryDate = new ExpiryDate(value);
        expiryDate.validate();
        return expiryDate;
    }

    protected validate(): void {
        // Regex: 
        // ^(0[1-9]|1[1, 2]) checkt of de maand 01 t/m 12 is
        // \/ is de slash separator
        // (\d{2}|\d{4})$ checkt of het jaar uit exact 2 of 4 cijfers bestaat
        const isValid = /^(0[1-9]|1[1, 2])\/(\d{2}|\d{4})$/.test(this._value);
        
        if (!isValid) {
            throw new InvalidExpiryDateException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof ExpiryDate)) {
            return false;
        }
        return this._value === other._value;
    }
}