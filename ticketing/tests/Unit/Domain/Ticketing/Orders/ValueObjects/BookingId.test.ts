import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { BookingId } from '@/Domain/Ticketing/Orders/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('BookingId - create without value - throws', () => {
    assertThrows(() => BookingId.create(''));
    assertThrows(() => BookingId.create('   '));
});

Deno.test('BookingId - create with specific UUID - stores that UUID', () => {
    // Arrange
    const specificUuid = '550e8400-e29b-41d4-a716-446655440000';

    // Act
    const id = BookingId.create(specificUuid);

    // Assert
    assertExists(id);
    assertEquals(id.value, specificUuid);
});
