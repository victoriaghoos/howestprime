import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    AgeRating,
    EmptyGenresException,
    Genre,
    Movie,
    MovieDuration,
    MovieId,
    MovieTitle,
    PosterUrl,
} from '@/Domain/Ticketing/Movies/mod.ts'; 

// ============================================
// MovieId Tests
// ============================================

Deno.test('MovieId - create without value - returns new instance', () => {
    // Arrange & Act
    const id = MovieId.create();

    // Assert
    assertExists(id);
});

Deno.test('MovieId - create with specific value - returns instance', () => {
    // Arrange
    const specificUuid = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';

    // Act
    const id = MovieId.create(specificUuid);

    // Assert
    assertExists(id);
    assertEquals(id.value, specificUuid);
});

// ============================================
// Movie Creation Tests
// ============================================

Deno.test('Movie - create with valid data - returns instance and calculates correct price', () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440010';
    const title = MovieTitle.create('The Matrix');
    const duration = MovieDuration.create(100); 
    const genres = [Genre.create('Sci-Fi'), Genre.create('Action')];
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/matrix.jpg');

    // Act
    const movie = Movie.create(externalMovieId, title, duration, genres, ageRating, posterUrl);

    // Assert
    assertExists(movie);
    assertEquals(movie.externalMovieId, externalMovieId);
    assertEquals(movie.title, title);
    assertEquals(movie.duration, duration);
    assertEquals(movie.ageRating, ageRating);
    assertEquals(movie.posterUrl, posterUrl);
    
    assertEquals(movie.price.value, 15);
});

Deno.test('Movie - create with duration over 100 - calculates price including intermission time', () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440011';
    const title = MovieTitle.create('The Lord of the Rings');
    const duration = MovieDuration.create(120); 
    const genres = [Genre.create('Fantasy')];
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/lotr.jpg');

    // Act
    const movie = Movie.create(externalMovieId, title, duration, genres, ageRating, posterUrl);

    // Assert
    assertEquals(movie.price.value, 19.5);
});

Deno.test('Movie - create with empty genres - throws exception', () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440012';
    const title = MovieTitle.create('Dune');
    const duration = MovieDuration.create(150);
    const emptyGenres: Genre[] =[];
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/dune.jpg');

    // Act & Assert
    assertThrows(
        () => Movie.create(externalMovieId, title, duration, emptyGenres, ageRating, posterUrl),
        EmptyGenresException,
    );
});

// ============================================
// Movie Behavior Tests
// ============================================

Deno.test('Movie - genres getter - returns a copy to protect internal state', () => {
    // Arrange
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440013';
    const title = MovieTitle.create('Inception');
    const duration = MovieDuration.create(148);
    const genres = [Genre.create('Sci-Fi')];
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/inception.jpg');

    const movie = Movie.create(externalMovieId, title, duration, genres, ageRating, posterUrl);

    // Act
    const returnedGenres = movie.genres;
    returnedGenres.push(Genre.create('Thriller'));

    // Assert
    assertEquals(movie.genres.length, 1);
    assertEquals(returnedGenres.length, 2);
});

Deno.test('Movie - create with undefined genres - throws EmptyGenresException', () => {
    const externalMovieId = '550e8400-e29b-41d4-a716-446655440014';
    const title = MovieTitle.create('Test');
    const duration = MovieDuration.create(90);
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/test.jpg');

    // Pass undefined at runtime to trigger the null/undefined branch
    const undefinedGenres: any = undefined;

    assertThrows(
        () => Movie.create(externalMovieId, title, duration, undefinedGenres, ageRating, posterUrl),
        EmptyGenresException,
    );
});

Deno.test('Movie - create with empty externalMovieId - throws Error', () => {
    const externalMovieId = '   ';
    const title = MovieTitle.create('Test Empty ID');
    const duration = MovieDuration.create(90);
    const genres = [Genre.create('Drama')];
    const ageRating = AgeRating.create(12);
    const posterUrl = PosterUrl.create('https://example.com/test.jpg');

    assertThrows(
        () => Movie.create(externalMovieId, title, duration, genres, ageRating, posterUrl),
        Error,
    );
});