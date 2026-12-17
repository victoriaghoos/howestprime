import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    InvalidMovieTitleException,
    MovieTitle,
} from '@/Domain/Ticketing/Movies/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('MovieTitle - create with valid title - returns instance', () => {
    // Arrange & Act
    const title = MovieTitle.create('The Matrix');

    // Assert
    assertExists(title);
    assertEquals(title.value, 'The Matrix');
});

Deno.test('MovieTitle - create with surrounding whitespace - trims whitespace and returns instance', () => {
    // Arrange & Act
    const title = MovieTitle.create('  Inception  ');

    // Assert
    assertExists(title);
    assertEquals(title.value, 'Inception');
});

Deno.test('MovieTitle - create with empty string - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => MovieTitle.create(''),
        InvalidMovieTitleException,
    );
});

Deno.test('MovieTitle - create with whitespace only - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => MovieTitle.create('   '),
        InvalidMovieTitleException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('MovieTitle - equals - returns true for same title', () => {
    // Arrange
    const title1 = MovieTitle.create('Avatar');
    const title2 = MovieTitle.create('Avatar');

    // Act
    const result = title1.equals(title2);

    // Assert
    assertEquals(result, true);
});

Deno.test('MovieTitle - equals - returns false for different title', () => {
    // Arrange
    const title1 = MovieTitle.create('Avatar');
    const title2 = MovieTitle.create('Titanic');

    // Act
    const result = title1.equals(title2);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieTitle - equals - returns false when compared to a different object type', () => {
    // Arrange
    const title = MovieTitle.create('Avatar');
    const fakeTitle = { _value: 'Avatar' } as any; 

    // Act
    const result = title.equals(fakeTitle);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieTitle - toString - returns string value', () => {
    // Arrange
    const title = MovieTitle.create('Gladiator');

    // Act
    const result = title.toString();

    // Assert
    assertEquals(result, 'Gladiator');
});