// Implements the MovieRepository port for in-memory persistence.
import { Optional } from '@domaincrafters/std';
import { Movie, type MovieId, type MovieRepository } from '@/Domain/Ticketing/Movies/mod.ts';
import { InMemoryContext } from '@/Infrastructure/Persistence/InMemory/Shared/mod.ts';

export class InMemoryMovieRepository implements MovieRepository {
    private readonly _movies: Map<string, Movie>;

    constructor(context: InMemoryContext) {
        this._movies = context.getAggregateRoots<MovieId, Movie>(Movie.name);
    }

    async byId(id: MovieId): Promise<Optional<Movie>> {
        const movie = this._movies.get(id.value);
        return await Promise.resolve(
            movie ? Optional.of<Movie>(movie) : Optional.empty<Movie>(),
        );
    }

    async byExternalMovieId(externalMovieId: string): Promise<Optional<Movie>> {
        const movie = Array.from(this._movies.values()).find((candidate) => 
            candidate.externalMovieId === externalMovieId
        );

        return await Promise.resolve(
            movie ? Optional.of<Movie>(movie) : Optional.empty<Movie>(),
        );
    }

    async save(movie: Movie): Promise<void> {
        this._movies.set(movie.id.value, movie);
        await Promise.resolve();
    }

    async remove(movie: Movie): Promise<void> {
        this._movies.delete(movie.id.value);
        await Promise.resolve();
    }
}
