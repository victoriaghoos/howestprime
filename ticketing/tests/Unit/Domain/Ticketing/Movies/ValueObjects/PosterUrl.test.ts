import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    InvalidPosterUrlException,
    PosterUrl,
} from '@/Domain/Ticketing/Movies/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('PosterUrl - create with valid url - returns instance', () => {
    // Arrange & Act
    const url = PosterUrl.create('https://example.com/poster.jpg');

    // Assert
    assertExists(url);
    assertEquals(url.value, 'https://example.com/poster.jpg');
});

Deno.test('PosterUrl - create with surrounding whitespace - trims whitespace and returns instance', () => {
    // Arrange & Act
    const url = PosterUrl.create('  https://example.com/poster.jpg  ');

    // Assert
    assertExists(url);
    assertEquals(url.value, 'https://example.com/poster.jpg');
});

Deno.test('PosterUrl - create with empty string - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => PosterUrl.create(''),
        InvalidPosterUrlException,
    );
});

Deno.test('PosterUrl - create with whitespace only - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => PosterUrl.create('   '),
        InvalidPosterUrlException,
    );
});

Deno.test('PosterUrl - create with invalid url format - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => PosterUrl.create('not-a-valid-url'),
        InvalidPosterUrlException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('PosterUrl - equals - returns true for same url', () => {
    // Arrange
    const url1 = PosterUrl.create('https://example.com/movie1.png');
    const url2 = PosterUrl.create('https://example.com/movie1.png');

    // Act
    const result = url1.equals(url2);

    // Assert
    assertEquals(result, true);
});

Deno.test('PosterUrl - equals - returns false for different url', () => {
    // Arrange
    const url1 = PosterUrl.create('https://example.com/movie1.png');
    const url2 = PosterUrl.create('https://example.com/movie2.png');

    // Act
    const result = url1.equals(url2);

    // Assert
    assertEquals(result, false);
});

Deno.test('PosterUrl - equals - returns false when compared to a different object type', () => {
    // Arrange
    const url = PosterUrl.create('https://example.com/poster.jpg');
    const fakeUrl = { _value: 'https://example.com/poster.jpg' } as any;

    // Act
    const result = url.equals(fakeUrl);

    // Assert
    assertEquals(result, false);
});

Deno.test('PosterUrl - toString - returns string value', () => {
    // Arrange
    const url = PosterUrl.create('https://example.com/poster.jpg');

    // Act
    const result = url.toString();

    // Assert
    assertEquals(result, 'https://example.com/poster.jpg');
});