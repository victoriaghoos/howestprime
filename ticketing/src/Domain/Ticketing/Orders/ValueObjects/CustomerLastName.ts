// validated last name VO used within the Customer composite.
import { ValueObject } from "../../../Shared/mod.ts";
import { InvalidCustomerException } from "../OrderExceptions.ts";

export class CustomerLastName extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : "";
    }

    static create(value: string): CustomerLastName {
        const lastName = new CustomerLastName(value);
        lastName.validate();
        return lastName;
    }

    protected validate(): void {
        if (!this._value || this._value === '') {
            throw new InvalidCustomerException("Lastname must not be empty or whitespace-only.");
        }
    }

    get value(): string { 
        return this._value; 
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CustomerLastName)) {
            return false;
        }
        return this._value === other._value;
    }
}