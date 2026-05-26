// simple value object representing a movie genre validated by domain rules.
import { ValueObject } from "../../../Shared/mod.ts"; 
import { InvalidGenreException } from "../MovieExceptions.ts";

export class Genre extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : ""; 
    }

    static create(value: string): Genre {
        const genre = new Genre(value);
        genre.validate();
        return genre;
    }

    protected validate(): void {
        if (!this._value || this._value === '') {
            throw new InvalidGenreException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof Genre)) {
            return false;
        }
        return this._value === other._value;
    }

    override toString(): string {
        return this._value;
    }
}