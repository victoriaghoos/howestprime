// validated email VO for customer contact details.
import { ValueObject } from "../../../Shared/mod.ts";
import { InvalidCustomerException } from "../OrderExceptions.ts";

export class CustomerEmail extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : "";
    }

    static create(value: string): CustomerEmail {
        const email = new CustomerEmail(value);
        email.validate();
        return email;
    }

    protected validate(): void {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this._value || !emailRegex.test(this._value)) {
            throw new InvalidCustomerException(`Email must be a valid format. Received: ${this._value}`);
        }
    }

    get value(): string { 
        return this._value; 
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CustomerEmail)) {
            return false;
        }
        return this._value === other._value;
    }
}