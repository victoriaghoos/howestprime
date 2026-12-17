import { assertEquals } from '@std/assert';
import {
    EmptyGenresException,
    InvalidAgeRatingException,
    InvalidGenreException,
    InvalidMovieDurationException,
    InvalidMovieTitleException,
    InvalidPosterUrlException,
    MissingIntermissionException,
} from '@/Domain/Ticketing/Movies/mod.ts'; 

Deno.test('InvalidMovieTitleException - message', () => {
    // Arrange
    const title = '   ';

    // Act
    const exception = new InvalidMovieTitleException(title);

    // Assert
    assertEquals(
        exception.message,
        'Movie title cannot be empty or whitespace-only. Received: "   ".',
    );
});

Deno.test('InvalidMovieDurationException - message', () => {
    // Arrange
    const duration = -15;

    // Act
    const exception = new InvalidMovieDurationException(duration);

    // Assert
    assertEquals(
        exception.message,
        'Movie duration must be greater than 0. Received: -15.',
    );
});

Deno.test('MissingIntermissionException - message', () => {
    // Arrange
    const duration = 120;

    // Act
    const exception = new MissingIntermissionException(duration);

    // Assert
    assertEquals(
        exception.message,
        'Movies with a duration greater than 100 minutes must include a 10-minute intermission. Total duration provided: 120.',
    );
});

Deno.test('EmptyGenresException - message', () => {
    // Act
    const exception = new EmptyGenresException();

    // Assert
    assertEquals(
        exception.message,
        'A movie must have at least one genre.',
    );
});

Deno.test('InvalidGenreException - message', () => {
    // Arrange
    const genre = '';

    // Act
    const exception = new InvalidGenreException(genre);

    // Assert
    assertEquals(
        exception.message,
        'Genre cannot be empty or whitespace-only. Received: "".',
    );
});

Deno.test('InvalidPosterUrlException - message', () => {
    // Arrange
    const url = 'not-a-valid-url';

    // Act
    const exception = new InvalidPosterUrlException(url);

    // Assert
    assertEquals(
        exception.message,
        'The provided poster URL is invalid or empty. Received: "not-a-valid-url".',
    );
});

Deno.test('InvalidAgeRatingException - message', () => {
    // Arrange
    const rating = -5;

    // Act
    const exception = new InvalidAgeRatingException(rating);

    // Assert
    assertEquals(
        exception.message,
        'Age rating must be a positive integer. Received: -5.',
    );
});