// validated short text VO for movie titles.
import { ValueObject } from "../../../Shared/mod.ts"; 
import { InvalidMovieTitleException } from "../MovieExceptions.ts";

export class MovieTitle extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : ""; 
    }

    static create(value: string): MovieTitle {
        const title = new MovieTitle(value);
        title.validate();
        return title;
    }

    protected validate(): void {
        if (!this._value || this._value === '') {
            throw new InvalidMovieTitleException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof MovieTitle)) {
            return false;
        }
        return this._value === other._value;
    }

    override toString(): string {
        return this._value;
    }
}