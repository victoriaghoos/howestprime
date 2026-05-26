// external payment provider ID VO used to map payments across systems.
import { ValueObject } from '../../../Shared/mod.ts';
import { InvalidExternalIdException } from '../PaymentExceptions.ts';

export class ExternalId extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value;
    }

    static create(value: string): ExternalId {
        const externalId = new ExternalId(value);
        externalId.validate();
        return externalId;
    }

    protected validate(): void {
        if (this._value == null || this._value.trim().length === 0) {
            throw new InvalidExternalIdException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof ExternalId)) {
            return false;
        }
        return this._value === other._value;
    }
}