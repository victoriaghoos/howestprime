// VO describing allowed payment methods (e.g., credit card, bank transfer).
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidPaymentMethodException } from '../PaymentExceptions.ts';

export class PaymentMethod extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): PaymentMethod {
        const paymentMethod = new PaymentMethod(value);
        paymentMethod.validate();
        return paymentMethod;
    }

    protected validate(): void {
        if (this._value !== 'Credit Card' && this._value !== 'Bank Transfer') {
            throw new InvalidPaymentMethodException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof PaymentMethod)) {
            return false;
        }
        return this._value === other._value;
    }
}