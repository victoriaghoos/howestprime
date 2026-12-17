import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    InvalidMovieDurationException,
    MovieDuration,
} from '@/Domain/Ticketing/Movies/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('MovieDuration - create with valid duration of 100 or less - returns exact value', () => {
    // Arrange & Act
    const duration = MovieDuration.create(100);

    // Assert
    assertExists(duration);
    assertEquals(duration.value, 100);
});

Deno.test('MovieDuration - create with valid duration over 100 - adds 10 to value and returns instance', () => {
    // Arrange & Act
    const duration = MovieDuration.create(120);

    // Assert
    assertExists(duration);
    assertEquals(duration.value, 130);
});

Deno.test('MovieDuration - create with zero - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => MovieDuration.create(0),
        InvalidMovieDurationException,
    );
});

Deno.test('MovieDuration - create with negative - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => MovieDuration.create(-15),
        InvalidMovieDurationException,
    );
});

Deno.test('MovieDuration - create with non-integer - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => MovieDuration.create(110.5),
        InvalidMovieDurationException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('MovieDuration - equals - returns true for same duration', () => {
    // Arrange
    const duration1 = MovieDuration.create(90);
    const duration2 = MovieDuration.create(90);

    // Act
    const result = duration1.equals(duration2);

    // Assert
    assertEquals(result, true);
});

Deno.test('MovieDuration - equals - returns false for different duration', () => {
    // Arrange
    const duration1 = MovieDuration.create(90);
    const duration2 = MovieDuration.create(120);

    // Act
    const result = duration1.equals(duration2);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieDuration - equals - returns false when compared to a different object type', () => {
    // Arrange
    const duration = MovieDuration.create(120);
    const fakeDuration = { _value: 130 } as any; 

    // Act
    const result = duration.equals(fakeDuration);

    // Assert
    assertEquals(result, false);
});

Deno.test('MovieDuration - toString - returns calculated numeric string', () => {
    // Arrange
    const duration = MovieDuration.create(120);

    // Act
    const result = duration.toString();

    // Assert
    assertEquals(result, '130');
});