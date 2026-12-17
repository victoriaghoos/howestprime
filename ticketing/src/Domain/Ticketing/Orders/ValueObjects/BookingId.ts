// external booking identifier wrapped as a VO to maintain domain identity semantics.
import { ValueObject } from '@/Domain/Shared/mod.ts';

export class BookingId extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();

        if (!value || value.trim().length === 0) {
            throw new Error('BookingId cannot be empty.');
        }

        this._value = value.trim();
    }

    static create(value: string): BookingId {
        return new BookingId(value);
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        return other instanceof BookingId && this._value === other.value;
    }
}