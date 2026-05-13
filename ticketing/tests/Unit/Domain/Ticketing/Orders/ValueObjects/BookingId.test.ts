import { assertEquals, assertExists } from '@std/assert';
import { BookingId } from '@/Domain/Ticketing/Orders/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('BookingId - create without value - generates new UUID', () => {
    // Act
    const id1 = BookingId.create();
    const id2 = BookingId.create();

    // Assert
    assertExists(id1);
    assertExists(id2);
    assertEquals(id1.value !== id2.value, true);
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
