// validated salutation VO (e.g., Mr., Ms., Mx.) used by Customer.
import { ValueObject } from "../../../Shared/mod.ts";
import { InvalidCustomerException } from "../OrderExceptions.ts";

export class CustomerSalutation extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : "";
    }

    static create(value: string): CustomerSalutation {
        const salutation = new CustomerSalutation(value);
        salutation.validate();
        return salutation;
    }

    protected validate(): void {
        const validSalutations = ['Mr.', 'Ms.', 'Mx.'];
        if (!validSalutations.includes(this._value)) {
            throw new InvalidCustomerException(`Salutation must be one of Mr., Ms., Mx. Received: ${this._value}`);
        }
    }

    get value(): string { 
        return this._value; 
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof CustomerSalutation)) {
            return false;
        }
        return this._value === other._value;
    }
}