// Implements the DocumentMapper port to map between Movie domain objects and MongoDB documents.
import type { Document } from '@mongodb';

import { Movie, MovieId } from '@/Domain/Ticketing/Movies/mod.ts';
import { Money } from '@/Domain/Shared/mod.ts';
import { type DocumentMapper } from '@/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { MovieTitle } from '@/Domain/Ticketing/Movies/ValueObjects/MovieTitle.ts';
import { MovieDuration } from '@/Domain/Ticketing/Movies/ValueObjects/MovieDuration.ts';
import { Genre } from '@/Domain/Ticketing/Movies/ValueObjects/Genre.ts';
import { AgeRating } from '@/Domain/Ticketing/Movies/ValueObjects/AgeRating.ts';
import { PosterUrl } from '@/Domain/Ticketing/Movies/ValueObjects/PosterUrl.ts';

interface MovieDocumentShape {
    _id?: string;
    id?: string;
    externalMovieId: string;
    title: string;
    duration: number;
    genres: string[];
    ageRating: number;
    posterUrl: string;
    price: number;
}

export class MovieDocumentMapper implements DocumentMapper<Movie> {
    toDocument(aggregate: Movie): Document {
        return {
            _id: aggregate.id.value,
            externalMovieId: aggregate.externalMovieId,
            title: aggregate.title.value,
            duration: aggregate.duration.value,
            // Omdat genres = lijst van Value Objects is, mappen naar string array
            genres: aggregate.genres.map(genre => genre.value),
            ageRating: aggregate.ageRating.value,
            posterUrl: aggregate.posterUrl.value,
            price: aggregate.price.value,
        };
    }

    reconstitute(document: Document): Movie {
        const snapshot = document as unknown as MovieDocumentShape;

        // Omzeil de private constructor en de Movie.create() factory
        const movie = Object.create(Movie.prototype) as {
            _id: MovieId;
            _externalMovieId: string;
            _title: MovieTitle;
            _duration: MovieDuration;
            _genres: Genre[];
            _ageRating: AgeRating;
            _posterUrl: PosterUrl;
            _price: Money;
            _domainEvents: unknown[];
        };

        // Koppel platte MongoDB data aan Value Objects
        movie._id = MovieId.create((snapshot._id ?? snapshot.id) as string);
        movie._externalMovieId = snapshot.externalMovieId ?? '';
        movie._title = MovieTitle.create(snapshot.title);
        movie._duration = this.reconstituteStoredDuration(snapshot.duration);
        movie._genres = snapshot.genres.map(g => Genre.create(g));
        movie._ageRating = AgeRating.create(snapshot.ageRating);
        movie._posterUrl = PosterUrl.create(snapshot.posterUrl);
        movie._price = Money.create(snapshot.price);
        movie._domainEvents = [];

        return movie as unknown as Movie;
    }

    private reconstituteStoredDuration(duration: number): MovieDuration {
        const movieDuration = Object.create(MovieDuration.prototype) as {
            _value: number;
        };

        movieDuration._value = duration;

        return movieDuration as unknown as MovieDuration;
    }
}