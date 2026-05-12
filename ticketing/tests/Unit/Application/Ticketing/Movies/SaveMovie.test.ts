import { assertEquals, assertExists, assertRejects } from '@std/assert';
import type { Logger } from '@/Application/Ports/mod.ts';
import { SaveMovie, type SaveMovieInput } from '@/Application/Ticketing/Movies/mod.ts';
import { EmptyGenresException, InvalidMovieTitleException } from '@/Domain/Ticketing/Movies/MovieExceptions.ts';
import {
    createMockMovieRepository,
    createMockUnitOfWork,
} from '@/tests/Unit/Application/Shared/mod.ts';

const mockLogger: Logger = {
    debug: () => {},
    info: () => {},
    warn: () => {},
    error: () => {},
};

Deno.test('SaveMovie - valid input - saves movie snapshot correctly', async () => {
    const mockMovieRepository = createMockMovieRepository();
    const unitOfWork = createMockUnitOfWork({
        repositories: new Map([[ 'Movie', mockMovieRepository ]]),
    });

    const useCase = new SaveMovie(unitOfWork, mockLogger);

    const input: SaveMovieInput = {
        movieId: '550e8400-e29b-41d4-a716-446655440000',
        title: 'The Matrix',
        duration: 136,
        genres: ['Action', 'Sci-Fi'],
        ageRating: 12,
        posterUrl: 'https://example.com/poster.jpg',
    };

    await useCase.execute(input);

    assertEquals(unitOfWork.doCalled, true);
    assertEquals(unitOfWork.getRepositoryCalled, true);
    assertEquals(mockMovieRepository.saveCalled, true);
    assertExists(mockMovieRepository.savedMovie);
    assertEquals(mockMovieRepository.savedMovie?.title.value, 'The Matrix');
    assertEquals(mockMovieRepository.savedMovie?.price.value, 146 * 0.15);
});

Deno.test('SaveMovie - invalid title - throws InvalidMovieTitleException', async () => {
    const mockMovieRepository = createMockMovieRepository();
    const unitOfWork = createMockUnitOfWork({
        repositories: new Map([[ 'Movie', mockMovieRepository ]]),
    });

    const useCase = new SaveMovie(unitOfWork, mockLogger);

    const input: SaveMovieInput = {
        movieId: '550e8400-e29b-41d4-a716-446655440000',
        title: '   ',
        duration: 136,
        genres: ['Action'],
        ageRating: 12,
        posterUrl: 'https://example.com/poster.jpg',
    };

    await assertRejects(
        () => useCase.execute(input),
        InvalidMovieTitleException,
    );

    assertEquals(unitOfWork.doCalled, true);
    assertEquals(unitOfWork.getRepositoryCalled, true);
    assertEquals(mockMovieRepository.saveCalled, false);
});

Deno.test('SaveMovie - empty genres - throws EmptyGenresException', async () => {
    const mockMovieRepository = createMockMovieRepository();
    const unitOfWork = createMockUnitOfWork({
        repositories: new Map([[ 'Movie', mockMovieRepository ]]),
    });

    const useCase = new SaveMovie(unitOfWork, mockLogger);

    const input: SaveMovieInput = {
        movieId: '550e8400-e29b-41d4-a716-446655440000',
        title: 'Inception',
        duration: 148,
        genres: [],
        ageRating: 12,
        posterUrl: 'https://example.com/poster.jpg',
    };

    await assertRejects(
        () => useCase.execute(input),
        EmptyGenresException,
    );

    assertEquals(unitOfWork.doCalled, true);
    assertEquals(unitOfWork.getRepositoryCalled, true);
    assertEquals(mockMovieRepository.saveCalled, false);
});