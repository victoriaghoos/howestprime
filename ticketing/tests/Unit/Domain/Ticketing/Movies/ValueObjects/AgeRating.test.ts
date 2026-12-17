import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    AgeRating,
    InvalidAgeRatingException,
} from '@/Domain/Ticketing/Movies/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('AgeRating - create with valid rating - returns instance', () => {
    // Arrange & Act
    const rating = AgeRating.create(12);

    // Assert
    assertExists(rating);
    assertEquals(rating.value, 12);
});

Deno.test('AgeRating - create with zero - returns instance', () => {
    // Arrange & Act
    const rating = AgeRating.create(0);

    // Assert
    assertExists(rating);
    assertEquals(rating.value, 0);
});

Deno.test('AgeRating - create with negative - throws exception', () => {
    // Act & Assert
    const error = assertThrows(
        () => AgeRating.create(-1),
        InvalidAgeRatingException,
    );

    assertEquals(error.name, "InvalidAgeRatingException");
});

Deno.test('AgeRating - create with non-integer - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => AgeRating.create(12.5),
        InvalidAgeRatingException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('AgeRating - equals - returns true for same rating', () => {
    // Arrange
    const rating1 = AgeRating.create(16);
    const rating2 = AgeRating.create(16);

    // Act
    const result = rating1.equals(rating2);

    // Assert
    assertEquals(result, true);
});

Deno.test('AgeRating - equals - returns false for different rating', () => {
    // Arrange
    const rating1 = AgeRating.create(12);
    const rating2 = AgeRating.create(16);

    // Act
    const result = rating1.equals(rating2);

    // Assert
    assertEquals(result, false);
});

Deno.test('AgeRating - equals - returns false when compared to a different object type', () => {
    // Arrange
    const rating = AgeRating.create(16);
    const fakeRating = { _value: 16 } as any;

    // Act
    const result = rating.equals(fakeRating);

    // Assert
    assertEquals(result, false);
});

Deno.test('AgeRating - toString - returns numeric string', () => {
    // Arrange
    const rating = AgeRating.create(18);

    // Act
    const result = rating.toString();

    // Assert
    assertEquals(result, '18');
});