import type { MovieRepository, Movie, MovieId } from
    '@/Domain/Ticketing/Movies/mod.ts';
import { Optional } from 'jsr:@domaincrafters/std@1';

interface MockMovieRepositoryOptions {
    byId?: (id: MovieId) => Promise<Optional<Movie>>;
    byExternalMovieId?: (externalMovieId: string) => Promise<Optional<Movie>>;
    save?: (movie: Movie) => Promise<void>;
    remove?: (movie: Movie) => Promise<void>;
}

export class MockMovieRepository implements MovieRepository {
    saveCalled = false;
    savedMovie: Movie | null = null;
    removeCalled = false;
    removedMovie: Movie | null = null;

    constructor(private readonly options: MockMovieRepositoryOptions = {}) {}

    async byId(id: MovieId): Promise<Optional<Movie>> {
        if (this.options.byId) {
            return this.options.byId(id);
        }
        return Optional.empty<Movie>();
    }

    async byExternalMovieId(externalMovieId: string): Promise<Optional<Movie>> {
        if (this.options.byExternalMovieId) {
            return this.options.byExternalMovieId(externalMovieId);
        }

        return Optional.empty<Movie>();
    }

    async save(movie: Movie): Promise<void> {
        this.saveCalled = true;
        this.savedMovie = movie;

        if (this.options.save) {
            return this.options.save(movie);
        }
    }

    async remove(movie: Movie): Promise<void> {
        this.removeCalled = true;
        this.removedMovie = movie;

        if (this.options.remove) {
            return this.options.remove(movie);
        }
    }
}

export function createMockMovieRepository(
    options: MockMovieRepositoryOptions = {},
): MockMovieRepository {
    return new MockMovieRepository(options);
}
