// numerical age rating VO enforcing non-negative integers.
import { ValueObject } from "../../../Shared/mod.ts"; 
import { InvalidAgeRatingException } from "../MovieExceptions.ts";

export class AgeRating extends ValueObject {
    private readonly _value: number;

    private constructor(value: number) {
        super();
        this._value = value;
    }

    static create(value: number): AgeRating {
        const rating = new AgeRating(value);
        rating.validate();
        return rating;
    }

    protected validate(): void {
        if (!Number.isInteger(this._value) || this._value < 0) {
            throw new InvalidAgeRatingException(this._value);
        }
    }

    get value(): number {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof AgeRating)) {
            return false;
        }
        return this._value === other._value;
    }

    override toString(): string {
        return this._value.toString();
    }
}