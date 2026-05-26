// monetary VO for payments, validated > 0 and finite.
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidPaymentAmountException } from '../PaymentExceptions.ts';

export class PaymentAmount extends ValueObject {
    private readonly _value: number;

    private constructor(value: number) {
        super();
        this._value = value;
    }

    static create(value: number): PaymentAmount {
        const paymentAmount = new PaymentAmount(value);
        paymentAmount.validate();
        return paymentAmount;
    }

    protected validate(): void {
        if (!Number.isFinite(this._value) || this._value <= 0) {
            throw new InvalidPaymentAmountException(this._value);
        }
    }

    get value(): number {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof PaymentAmount)) {
            return false;
        }
        return this._value === other._value;
    }
}