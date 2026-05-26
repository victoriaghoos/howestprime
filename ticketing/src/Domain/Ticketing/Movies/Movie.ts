// Aggregate representing a local snapshot of a Movie from the Movies microservice.
// Used internally to calculate ticket prices and generate orders independently.
import { AggregateRoot, UUIDEntityId } from "../../Shared/mod.ts"; 
import { Money } from "../../Shared/ValueObjects/Money.ts"; 
import { MovieTitle } from "./ValueObjects/MovieTitle.ts";
import { MovieDuration } from "./ValueObjects/MovieDuration.ts";
import { Genre } from "./ValueObjects/Genre.ts";
import { PosterUrl } from "./ValueObjects/PosterUrl.ts";
import { AgeRating } from "./ValueObjects/AgeRating.ts";
import { EmptyGenresException } from "./MovieExceptions.ts";

export class MovieId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(value?: string): MovieId {
        return new MovieId(value);
    }
}

// `externalMovieId` is stored as a correlation key to link incoming bookings to local movies
export class Movie extends AggregateRoot<MovieId> {
    private readonly _externalMovieId: string;
    private readonly _title: MovieTitle;
    private readonly _duration: MovieDuration;
    private readonly _genres: Genre[];
    private readonly _ageRating: AgeRating;
    private readonly _posterUrl: PosterUrl;
    private readonly _price: Money;

    private constructor(
        id: MovieId,
        externalMovieId: string,
        title: MovieTitle,
        duration: MovieDuration,
        genres: Genre[],
        ageRating: AgeRating,
        posterUrl: PosterUrl,
        price: Money
    ) {
        super(id);
        this._externalMovieId = externalMovieId;
        this._title = title;
        this._duration = duration;
        this._genres = genres;
        this._ageRating = ageRating;
        this._posterUrl = posterUrl;
        this._price = price;
    }

    static create(
        externalMovieId: string,
        title: MovieTitle,
        duration: MovieDuration,
        genres: Genre[],
        ageRating: AgeRating,
        posterUrl: PosterUrl
    ): Movie {
        if (!genres || genres.length === 0) {
            throw new EmptyGenresException();
        }

        if (typeof externalMovieId !== 'string' || externalMovieId.trim().length === 0) {
            throw new Error('External movie id is required.');
        }

        // Bereken de prijs ($0.15 x durationInMinutes)
        // Aangezien MovieDuration de pauze (intermission) al intern heeft opgeteld, 
        // klopt 'duration.value' hier altijd
        const calculatedPrice = duration.value * 0.15;
        const price = Money.create(calculatedPrice); 

        return new Movie(
            MovieId.create(),
            externalMovieId.trim(),
            title,
            duration,
            genres,
            ageRating,
            posterUrl,
            price
        );
    }

    get title(): MovieTitle {
        return this._title;
    }

    get externalMovieId(): string {
        return this._externalMovieId;
    }

    get duration(): MovieDuration {
        return this._duration;
    }

    get genres(): Genre[] {
        // Return een copy om te voorkomen dat de interne array gemuteerd wordt
        return [...this._genres]; 
    }

    get ageRating(): AgeRating {
        return this._ageRating;
    }

    get posterUrl(): PosterUrl {
        return this._posterUrl;
    }

    get price(): Money {
        return this._price;
    }
}