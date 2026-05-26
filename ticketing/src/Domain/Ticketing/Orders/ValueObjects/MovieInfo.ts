// snapshot VO embedded in Order capturing movie details used for booking and pricing decisions.
import { ValueObject } from "../../../Shared/mod.ts";
import type { Money } from "../../../Shared/ValueObjects/Money.ts";
import type { 
    MovieTitle, 
    MovieDuration, 
    Genre, 
    PosterUrl, 
    AgeRating 
} from "../../Movies/mod.ts";

export class MovieInfo extends ValueObject {
    private readonly _movieId: string;
    private readonly _title: MovieTitle;
    private readonly _duration: MovieDuration;
    private readonly _genres: Genre[];
    private readonly _posterUrl: PosterUrl;
    private readonly _ageRating: AgeRating;
    private readonly _price: Money;

    private constructor(
        movieId: string,
        title: MovieTitle,
        duration: MovieDuration,
        genres: Genre[],
        posterUrl: PosterUrl,
        ageRating: AgeRating,
        price: Money
    ) {
        super();
        this._movieId = movieId;
        this._title = title;
        this._duration = duration;
        this._genres = genres;
        this._posterUrl = posterUrl;
        this._ageRating = ageRating;
        this._price = price;
    }

    static create(
        movieId: string,
        title: MovieTitle,
        duration: MovieDuration,
        genres: Genre[],
        posterUrl: PosterUrl,
        ageRating: AgeRating,
        price: Money
    ): MovieInfo {
        return new MovieInfo(
            movieId, 
            title, 
            duration, 
            genres, 
            posterUrl, 
            ageRating, 
            price
        );
    }

    get movieId(): string { return this._movieId; }
    get title(): MovieTitle { return this._title; }
    get duration(): MovieDuration { return this._duration; }
    get genres(): Genre[] { return this._genres; }
    get posterUrl(): PosterUrl { return this._posterUrl; }
    get ageRating(): AgeRating { return this._ageRating; }
    get price(): Money { return this._price; }

    equals(other: ValueObject): boolean {
        if (!(other instanceof MovieInfo)) {
            return false;
        }

        const genresEqual = this._genres.length === other._genres.length &&
            this._genres.every((g, index) => g.equals(other._genres[index]!));

        return this._movieId === other._movieId &&
               this._title.equals(other._title) &&
               this._duration.equals(other._duration) &&
               genresEqual &&
               this._posterUrl.equals(other._posterUrl) &&
               this._ageRating.equals(other._ageRating) &&
               this._price.equals(other._price);
    }
}