import { assertEquals, assertExists } from '@std/assert';
import { MovieInfo } from '@/Domain/Ticketing/Orders/ValueObjects/MovieInfo.ts';
import {
    MovieTitle,
    MovieDuration,
    Genre,
    PosterUrl,
    AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import { Money } from '@/Domain/Shared/ValueObjects/Money.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('MovieInfo - create with valid parameters - returns instance with all fields', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('The Matrix');
    const duration = MovieDuration.create(136);
    const genres = [Genre.create('Sci-Fi'), Genre.create('Action')];
    const poster = PosterUrl.create('https://example.com/matrix.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(15);

    // Act
    const info = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);

    // Assert
    assertExists(info);
    assertEquals(info.movieId, movieId);
    assertEquals(info.title, title);
    assertEquals(info.duration, duration);
    assertEquals(info.genres.length, 2);
    assertEquals(info.posterUrl, poster);
    assertEquals(info.ageRating, ageRating);
    assertEquals(info.price, price);
});

Deno.test('MovieInfo - genres getter - returns genres array', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Inception');
    const duration = MovieDuration.create(148);
    const genres = [Genre.create('Sci-Fi'), Genre.create('Thriller')];
    const poster = PosterUrl.create('https://example.com/inception.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(20);

    const info = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);

    // Act
    const returnedGenres = info.genres;

    // Assert
    assertEquals(returnedGenres.length, 2);
    assertEquals(returnedGenres[0]!.value, 'Sci-Fi');
    assertEquals(returnedGenres[1]!.value, 'Thriller');
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('MovieInfo - equals - returns true for identical movie info', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Avatar');
    const duration = MovieDuration.create(162);
    const genres = [Genre.create('Sci-Fi'), Genre.create('Adventure')];
    const poster = PosterUrl.create('https://example.com/avatar.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(18.5);

    const info1 = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
    const info2 = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);

    // Act
    const result = info1.equals(info2);

    // Assert
    assertEquals(result, true);
});

Deno.test('MovieInfo - equals - returns false for different titles', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const duration = MovieDuration.create(120);
    const genres = [Genre.create('Action')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(16);
    const price = Money.create(15);

    const info1 = MovieInfo.create(movieId, MovieTitle.create('Movie A'), duration, genres, poster, ageRating, price);
    const info2 = MovieInfo.create(movieId, MovieTitle.create('Movie B'), duration, genres, poster, ageRating, price);

    // Act
    const result = info1.equals(info2);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieInfo - equals - returns false for different prices', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);

    const info1 = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, Money.create(10));
    const info2 = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, Money.create(15));

    // Act
    const result = info1.equals(info2);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieInfo - equals - returns false for different genres', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Multi-Genre');
    const duration = MovieDuration.create(110);
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(12);

    const info1 = MovieInfo.create(movieId, title, duration, [Genre.create('Action')], poster, ageRating, price);
    const info2 = MovieInfo.create(movieId, title, duration, [Genre.create('Comedy')], poster, ageRating, price);

    // Act
    const result = info1.equals(info2);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieInfo - equals - returns false when compared to different object type', () => {
    // Arrange
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(12);

    const info = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
    const fakeInfo = { movieId } as any;

    // Act
    const result = info.equals(fakeInfo);

    // Assert
    assertEquals(result, false);
});
