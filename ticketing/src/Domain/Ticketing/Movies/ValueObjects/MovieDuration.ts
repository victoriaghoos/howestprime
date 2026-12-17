// Movie duration VO encapsulating runtime rules and intermission logic for movies longer than 100 minutes.
import { ValueObject } from "../../../Shared/mod.ts"; 
import { InvalidMovieDurationException } from "../MovieExceptions.ts";

export class MovieDuration extends ValueObject {
    private readonly _value: number;

    private constructor(originalDuration: number) {
        super();
        this._value = originalDuration > 100 ? originalDuration + 10 : originalDuration;
    }

    static create(originalDuration: number): MovieDuration {
        const duration = new MovieDuration(originalDuration);
        duration.validate(originalDuration);
        return duration;
    }

    protected validate(originalDuration: number): void {
        if (!Number.isInteger(originalDuration) || originalDuration <= 0) {
            throw new InvalidMovieDurationException(originalDuration);
        }
    }

    get value(): number {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof MovieDuration)) {
            return false;
        }
        return this._value === other._value;
    }

    override toString(): string {
        return this._value.toString();
    }
}