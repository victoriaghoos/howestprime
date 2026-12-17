import { assertEquals, assertExists, assertRejects } from '@std/assert';
import type { Logger } from '@/Application/Ports/mod.ts';
import { CreateOrderFromBooking, type CreateOrderFromBookingInput } from '@/Application/Ticketing/Orders/CreateOrderFromBooking.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';
import {
    InvalidSeatCountException,
} from '@/Domain/Ticketing/Orders/OrderExceptions.ts';
import {
    Movie,
    MovieTitle,
    MovieDuration,
    Genre,
    PosterUrl,
    AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import { Optional } from 'jsr:@domaincrafters/std@1';
import {
    createMockMovieRepository,
    createMockUnitOfWork,
} from '@/tests/Unit/Application/Shared/mod.ts';

class MockOrderRepository {
    saveCalled = false;
    savedOrder: unknown = null;

    async save(order: unknown): Promise<void> {
        this.saveCalled = true;
        this.savedOrder = order;
    }
}

const mockLogger: Logger = {
    debug: () => {},
    info: () => {},
    warn: () => {},
    error: () => {},
};

function createTestMovie(
    externalMovieId: string,
    title: string = 'Test Movie',
): Movie {
    const movieTitle = MovieTitle.create(title);
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const posterUrl = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);

    return Movie.create(
        externalMovieId,
        movieTitle,
        duration,
        genres,
        ageRating,
        posterUrl,
    );
}

Deno.test('CreateOrderFromBooking - valid input with standard visitors - creates order and returns orderId', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440000';
    const testMovie = createTestMovie(externalMovieId, 'Test Movie 1');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440001',
        movieId: externalMovieId,
        room: 'Room A',
        showtime: new Date('2024-06-15T19:00:00Z'),
        standardVisitors: 3,
        discountedVisitors: 0,
        seatNumbers: [1, 2, 3],
    };

    // Act
    const orderId = await useCase.execute(input);

    // Assert
    assertExists(orderId);
    assertEquals(typeof orderId, 'string');
    assertEquals(mockOrderRepository.saveCalled, true);
    assertExists(mockOrderRepository.savedOrder);
});

Deno.test('CreateOrderFromBooking - valid input with standard and discounted visitors - creates order', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440002';
    const testMovie = createTestMovie(externalMovieId, 'Mixed Visitors Movie');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440003',
        movieId: externalMovieId,
        room: 'Room B',
        showtime: new Date('2024-06-16T20:00:00Z'),
        standardVisitors: 2,
        discountedVisitors: 1,
        seatNumbers: [5, 6, 7],
    };

    // Act
    const orderId = await useCase.execute(input);

    // Assert
    assertExists(orderId);
    assertEquals(mockOrderRepository.saveCalled, true);
});

Deno.test('CreateOrderFromBooking - only discounted visitors - creates order', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440004';
    const testMovie = createTestMovie(externalMovieId, 'Discount Movie');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440005',
        movieId: externalMovieId,
        room: 'Room C',
        showtime: new Date('2024-06-17T18:30:00Z'),
        standardVisitors: 0,
        discountedVisitors: 2,
        seatNumbers: [10, 11],
    };

    // Act
    const orderId = await useCase.execute(input);

    // Assert
    assertExists(orderId);
    assertEquals(mockOrderRepository.saveCalled, true);
});

Deno.test('CreateOrderFromBooking - movie not found - throws DomainException', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440099';

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (): Promise<Optional<Movie>> => Optional.empty<Movie>(),
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440100',
        movieId: externalMovieId,
        room: 'Room D',
        showtime: new Date('2024-06-18T19:00:00Z'),
        standardVisitors: 1,
        discountedVisitors: 0,
        seatNumbers: [1],
    };

    // Act & Assert
    await assertRejects(
        () => useCase.execute(input),
        DomainException,
    );

    assertEquals(mockOrderRepository.saveCalled, false);
});

Deno.test('CreateOrderFromBooking - seat count mismatch (fewer seats) - throws InvalidSeatCountException', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440006';
    const testMovie = createTestMovie(externalMovieId, 'Seat Count Test 1');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440007',
        movieId: externalMovieId,
        room: 'Room E',
        showtime: new Date('2024-06-19T19:00:00Z'),
        standardVisitors: 3,
        discountedVisitors: 1,
        seatNumbers: [1, 2], // Only 2 seats, but need 4
    };

    // Act & Assert
    await assertRejects(
        () => useCase.execute(input),
        InvalidSeatCountException,
    );

    assertEquals(mockOrderRepository.saveCalled, false);
});

Deno.test('CreateOrderFromBooking - seat count mismatch (excess seats) - throws InvalidSeatCountException', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440008';
    const testMovie = createTestMovie(externalMovieId, 'Seat Count Test 2');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    const useCase = new CreateOrderFromBooking(unitOfWork, mockLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440009',
        movieId: externalMovieId,
        room: 'Room F',
        showtime: new Date('2024-06-20T19:00:00Z'),
        standardVisitors: 2,
        discountedVisitors: 0,
        seatNumbers: [1, 2, 3, 4, 5], // 5 seats, but only need 2
    };

    // Act & Assert
    await assertRejects(
        () => useCase.execute(input),
        InvalidSeatCountException,
    );

    assertEquals(mockOrderRepository.saveCalled, false);
});

Deno.test('CreateOrderFromBooking - logger.info throws during movieIds logging - does not fail and saves order', async () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440010';
    const testMovie = createTestMovie(externalMovieId, 'Logger Throws Movie');

    const mockMovieRepository = createMockMovieRepository({
        byExternalMovieId: async (value: string) => {
            if (value === externalMovieId) {
                return Optional.of(testMovie) as Optional<Movie>;
            }
            return Optional.empty<Movie>();
        },
    } as any);

    const mockOrderRepository = new MockOrderRepository();

    const repositories = new Map<string, unknown>();
    repositories.set('Movie', mockMovieRepository);
    repositories.set('Order', mockOrderRepository);

    const unitOfWork = createMockUnitOfWork({
        repositories: repositories as unknown as Map<string, any>,
    });

    // Logger that throws only when logging the movieIds debug/info
    const throwingLogger: Logger = {
        debug: () => {},
        info: (message?: unknown) => {
            if (message === 'Order tickets movieIds') {
                throw new Error('simulated logger failure');
            }
        },
        warn: () => {},
        error: () => {},
    };

    const useCase = new CreateOrderFromBooking(unitOfWork, throwingLogger);

    const input: CreateOrderFromBookingInput = {
        bookingId: '550e8400-e29b-41d4-a716-446655440011',
        movieId: externalMovieId,
        room: 'Room G',
        showtime: new Date('2024-06-21T19:00:00Z'),
        standardVisitors: 2,
        discountedVisitors: 0,
        seatNumbers: [20, 21],
    };

    // Act
    const orderId = await useCase.execute(input);

    // Assert
    assertExists(orderId);
    assertEquals(mockOrderRepository.saveCalled, true);
});
