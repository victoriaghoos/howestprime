// validated URL VO representing movie poster location.
import { ValueObject } from "../../../Shared/mod.ts"; 
import { InvalidPosterUrlException } from "../MovieExceptions.ts";

export class PosterUrl extends ValueObject {
    private readonly _value: string;

    private constructor(value: string) {
        super();
        this._value = value ? value.trim() : "";
    }

    static create(value: string): PosterUrl {
        const posterUrl = new PosterUrl(value);
        posterUrl.validate();
        return posterUrl;
    }

    protected validate(): void {
        if (!this._value || this._value === '') {
            throw new InvalidPosterUrlException(this._value);
        }

        try {
            new URL(this._value);
        } catch { 
            throw new InvalidPosterUrlException(this._value);
        }
    }

    get value(): string {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof PosterUrl)) {
            return false;
        }
        return this._value === other._value;
    }

    override toString(): string {
        return this._value;
    }
}