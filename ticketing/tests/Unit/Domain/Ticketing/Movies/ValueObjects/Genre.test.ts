import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    Genre,
    InvalidGenreException,
} from '@/Domain/Ticketing/Movies/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('Genre - create with valid genre - returns instance', () => {
    // Arrange & Act
    const genre = Genre.create('Action');

    // Assert
    assertExists(genre);
    assertEquals(genre.value, 'Action');
});

Deno.test('Genre - create with surrounding whitespace - trims whitespace and returns instance', () => {
    // Arrange & Act
    const genre = Genre.create('  Comedy  ');

    // Assert
    assertExists(genre);
    assertEquals(genre.value, 'Comedy');
});

Deno.test('Genre - create with empty string - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => Genre.create(''),
        InvalidGenreException,
    );
});

Deno.test('Genre - create with whitespace only - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => Genre.create('   '),
        InvalidGenreException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('Genre - equals - returns true for same genre', () => {
    // Arrange
    const genre1 = Genre.create('Drama');
    const genre2 = Genre.create('Drama');

    // Act
    const result = genre1.equals(genre2);

    // Assert
    assertEquals(result, true);
});

Deno.test('Genre - equals - returns false for different genre', () => {
    // Arrange
    const genre1 = Genre.create('Drama');
    const genre2 = Genre.create('Horror');

    // Act
    const result = genre1.equals(genre2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Genre - equals - returns false when compared to a different object type', () => {
    // Arrange
    const genre = Genre.create('Action');
    const fakeGenre = { _value: 'Action' } as any;

    // Act
    const result = genre.equals(fakeGenre);

    // Assert
    assertEquals(result, false);
});

Deno.test('Genre - toString - returns string value', () => {
    // Arrange
    const genre = Genre.create('Thriller');

    // Act
    const result = genre.toString();

    // Assert
    assertEquals(result, 'Thriller');
});