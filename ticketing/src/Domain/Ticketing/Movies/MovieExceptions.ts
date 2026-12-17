// movie-related business rule violations local to the Movies bounded context.
import { DomainException } from "../../Shared/mod.ts"; 

export class InvalidMovieTitleException extends DomainException {
    constructor(title: string) {
        super(`Movie title cannot be empty or whitespace-only. Received: "${title}".`);
        this.name = "InvalidMovieTitleException";
    }
}

export class InvalidMovieDurationException extends DomainException {
    constructor(duration: number) {
        super(`Movie duration must be greater than 0. Received: ${duration}.`);
        this.name = "InvalidMovieDurationException";
    }
}

export class MissingIntermissionException extends DomainException {
    constructor(duration: number) {
        super(`Movies with a duration greater than 100 minutes must include a 10-minute intermission. Total duration provided: ${duration}.`);
        this.name = "MissingIntermissionException";
    }
}

export class EmptyGenresException extends DomainException {
    constructor() {
        super("A movie must have at least one genre.");
        this.name = "EmptyGenresException";
    }
}

export class InvalidGenreException extends DomainException {
    constructor(genre: string) {
        super(`Genre cannot be empty or whitespace-only. Received: "${genre}".`);
        this.name = "InvalidGenreException";
    }
}

export class InvalidPosterUrlException extends DomainException {
    constructor(url: string) {
        super(`The provided poster URL is invalid or empty. Received: "${url}".`);
        this.name = "InvalidPosterUrlException";
    }
}

export class InvalidAgeRatingException extends DomainException {
    constructor(rating: number) {
        super(`Age rating must be a positive integer. Received: ${rating}.`);
        this.name = "InvalidAgeRatingException";
    }
}