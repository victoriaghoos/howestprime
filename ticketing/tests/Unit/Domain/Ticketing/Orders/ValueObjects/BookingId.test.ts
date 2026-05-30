import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { BookingId } from '@/Domain/Ticketing/Orders/mod.ts';
import { ValueObject } from '@/Domain/Shared/mod.ts';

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

Deno.test('BookingId - create trims whitespace from value', () => {
    const id = BookingId.create('  abc-123  ');
    assertExists(id);
    assertEquals(id.value, 'abc-123');
});

Deno.test('BookingId - equals true for same value, false for different value', () => {
    const a = BookingId.create('id-1');
    const b = BookingId.create('id-1');
    const c = BookingId.create('id-2');

    assertEquals(a.equals(b), true);
    assertEquals(a.equals(c), false);
});

Deno.test('BookingId - equals returns false for other ValueObject subclass', () => {
    class OtherVO extends ValueObject {
        constructor(private _value: string) { super(); }
        get value() { return this._value; }
        equals(other: ValueObject): boolean {
            return other instanceof OtherVO && this._value === (other as OtherVO).value;
        }
    }

    const a = BookingId.create('same-id');
    const other = new OtherVO('same-id');

    assertEquals(a.equals(other as unknown as ValueObject), false);
});
