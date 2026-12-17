import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { Seat, VisitorType } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidSeatNumberException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('Seat - create with valid number and Standard visitor type - returns instance', () => {
    // Act
    const seat = Seat.create(5, VisitorType.Standard);

    // Assert
    assertExists(seat);
    assertEquals(seat.seatNumber, 5);
    assertEquals(seat.isStandard(), true);
    assertEquals(seat.isDiscounted(), false);
});

Deno.test('Seat - create with valid number and Discounted visitor type - returns instance', () => {
    // Act
    const seat = Seat.create(12, VisitorType.Discounted);

    // Assert
    assertExists(seat);
    assertEquals(seat.seatNumber, 12);
    assertEquals(seat.isDiscounted(), true);
    assertEquals(seat.isStandard(), false);
});

Deno.test('Seat - create with zero - throws InvalidSeatNumberException', () => {
    // Act & Assert
    assertThrows(
        () => Seat.create(0, VisitorType.Standard),
        InvalidSeatNumberException,
    );
});

Deno.test('Seat - create with negative number - throws InvalidSeatNumberException', () => {
    // Act & Assert
    assertThrows(
        () => Seat.create(-5, VisitorType.Standard),
        InvalidSeatNumberException,
    );
});

Deno.test('Seat - create with decimal number - throws InvalidSeatNumberException', () => {
    // Act & Assert
    assertThrows(
        () => Seat.create(1.5 as unknown as number, VisitorType.Standard),
        InvalidSeatNumberException,
    );
});

// ============================================
// Property Tests
// ============================================

Deno.test('Seat - visitorType getter - returns Standard visitor type', () => {
    // Arrange
    const seat = Seat.create(1, VisitorType.Standard);

    // Act
    const visitorType = seat.visitorType;

    // Assert
    assertEquals(visitorType, 'standard');
});

Deno.test('Seat - visitorType getter - returns Discounted visitor type', () => {
    // Arrange
    const seat = Seat.create(2, VisitorType.Discounted);

    // Act
    const visitorType = seat.visitorType;

    // Assert
    assertEquals(visitorType, 'discounted');
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('Seat - equals - returns true for same seat number and visitor type', () => {
    // Arrange
    const seat1 = Seat.create(3, VisitorType.Standard);
    const seat2 = Seat.create(3, VisitorType.Standard);

    // Act
    const result = seat1.equals(seat2);

    // Assert
    assertEquals(result, true);
});

Deno.test('Seat - equals - returns false for different seat numbers', () => {
    // Arrange
    const seat1 = Seat.create(3, VisitorType.Standard);
    const seat2 = Seat.create(4, VisitorType.Standard);

    // Act
    const result = seat1.equals(seat2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Seat - equals - returns false for different visitor types', () => {
    // Arrange
    const seat1 = Seat.create(3, VisitorType.Standard);
    const seat2 = Seat.create(3, VisitorType.Discounted);

    // Act
    const result = seat1.equals(seat2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Seat - equals - returns false when compared to a different object type', () => {
    // Arrange
    const seat = Seat.create(5, VisitorType.Standard);
    const fakeSeat = { _seatNumber: 5 } as any;

    // Act
    const result = seat.equals(fakeSeat);

    // Assert
    assertEquals(result, false);
});

// ============================================
// Edge Case Tests
// ============================================

Deno.test('Seat - create with large seat number - returns instance', () => {
    // Act
    const seat = Seat.create(9999, VisitorType.Standard);

    // Assert
    assertExists(seat);
    assertEquals(seat.seatNumber, 9999);
});

Deno.test('Seat - isStandard - returns true for Standard visitor', () => {
    // Arrange
    const seat = Seat.create(7, VisitorType.Standard);

    // Act
    const result = seat.isStandard();

    // Assert
    assertEquals(result, true);
});

Deno.test('Seat - isStandard - returns false for Discounted visitor', () => {
    // Arrange
    const seat = Seat.create(8, VisitorType.Discounted);

    // Act
    const result = seat.isStandard();

    // Assert
    assertEquals(result, false);
});

Deno.test('Seat - isDiscounted - returns true for Discounted visitor', () => {
    // Arrange
    const seat = Seat.create(9, VisitorType.Discounted);

    // Act
    const result = seat.isDiscounted();

    // Assert
    assertEquals(result, true);
});

Deno.test('Seat - isDiscounted - returns false for Standard visitor', () => {
    // Arrange
    const seat = Seat.create(10, VisitorType.Standard);

    // Act
    const result = seat.isDiscounted();

    // Assert
    assertEquals(result, false);
});
