// validated first name VO used within the Customer composite.
import { ValueObject } from "../../../Shared/mod.ts";
import { InvalidCustomerException } from "../OrderExceptions.ts";

export class CustomerFirstName extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : "";
    }

    static create(value: string): CustomerFirstName {
        const firstName = new CustomerFirstName(value);
        firstName.validate();
        return firstName;
    }

    protected validate(): void {
        if (!this._value || this._value === '') {
            throw new InvalidCustomerException("Firstname must not be empty or whitespace-only.");
        }
    }

    get value(): string { 
        return this._value; 
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CustomerFirstName)) {
            return false;
        }
        return this._value === other._value;
    }
}