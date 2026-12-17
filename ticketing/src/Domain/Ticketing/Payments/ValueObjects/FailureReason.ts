// descriptive VO for why a payment failed, validated non-empty.
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidFailureReasonException } from '../PaymentExceptions.ts';

export class FailureReason extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): FailureReason {
        const failureReason = new FailureReason(value);
        failureReason.validate();
        return failureReason;
    }

    protected validate(): void {
        if (this._value == null || this._value.trim().length === 0) {
            throw new InvalidFailureReasonException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof FailureReason)) {
            return false;
        }
        return this._value === other._value;
    }
}