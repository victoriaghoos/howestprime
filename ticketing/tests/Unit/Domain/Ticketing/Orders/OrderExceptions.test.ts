import { assertEquals } from '@std/assert';
import {
    InvalidOrderStatusTransitionException,
    InvalidSeatNumberException,
    InvalidSeatCountException,
    InvalidRoomException,
    InvalidCustomerException,
} from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

Deno.test('InvalidOrderStatusTransitionException - message', () => {
    // Arrange
    const from = 'open';
    const to = 'ticketReleased';

    // Act
    const exception = new InvalidOrderStatusTransitionException(from, to);

    // Assert
    assertEquals(
        exception.message,
        'Invalid order status transition from "open" to "ticketReleased".',
    );
});

Deno.test('InvalidOrderStatusTransitionException - name', () => {
    // Arrange
    const exception = new InvalidOrderStatusTransitionException('paid', 'open');

    // Act & Assert
    assertEquals(exception.name, 'InvalidOrderStatusTransitionException');
});

Deno.test('InvalidSeatNumberException - message with zero', () => {
    // Arrange
    const seatNumber = 0;

    // Act
    const exception = new InvalidSeatNumberException(seatNumber);

    // Assert
    assertEquals(
        exception.message,
        'Seat number must be an integer greater than 0. Received: 0.',
    );
});

Deno.test('InvalidSeatNumberException - message with negative', () => {
    // Arrange
    const seatNumber = -5;

    // Act
    const exception = new InvalidSeatNumberException(seatNumber);

    // Assert
    assertEquals(
        exception.message,
        'Seat number must be an integer greater than 0. Received: -5.',
    );
});

Deno.test('InvalidSeatNumberException - message with decimal', () => {
    // Arrange
    const seatNumber = 1.5;

    // Act
    const exception = new InvalidSeatNumberException(seatNumber);

    // Assert
    assertEquals(
        exception.message,
        'Seat number must be an integer greater than 0. Received: 1.5.',
    );
});

Deno.test('InvalidSeatNumberException - name', () => {
    // Arrange
    const exception = new InvalidSeatNumberException(-1);

    // Act & Assert
    assertEquals(exception.name, 'InvalidSeatNumberException');
});

Deno.test('InvalidSeatCountException - message', () => {
    // Arrange
    const expected = 5;
    const actual = 3;

    // Act
    const exception = new InvalidSeatCountException(expected, actual);

    // Assert
    assertEquals(
        exception.message,
        'Invalid seat count. Expected 5 seats based on visitor counts, but received 3 seats.',
    );
});

Deno.test('InvalidSeatCountException - message with excess seats', () => {
    // Arrange
    const expected = 2;
    const actual = 7;

    // Act
    const exception = new InvalidSeatCountException(expected, actual);

    // Assert
    assertEquals(
        exception.message,
        'Invalid seat count. Expected 2 seats based on visitor counts, but received 7 seats.',
    );
});

Deno.test('InvalidSeatCountException - name', () => {
    // Arrange
    const exception = new InvalidSeatCountException(10, 5);

    // Act & Assert
    assertEquals(exception.name, 'InvalidSeatCountException');
});

Deno.test('InvalidRoomException - message', () => {
    // Act
    const exception = new InvalidRoomException();

    // Assert
    assertEquals(
        exception.message,
        'Room cannot be empty or whitespace.',
    );
});

Deno.test('InvalidRoomException - name', () => {
    // Arrange
    const exception = new InvalidRoomException();

    // Act & Assert
    assertEquals(exception.name, 'InvalidRoomException');
});

Deno.test('InvalidCustomerException - custom message', () => {
    // Arrange
    const customMessage = 'Customer salutation must be one of Mr., Ms., Mx.';

    // Act
    const exception = new InvalidCustomerException(customMessage);

    // Assert
    assertEquals(exception.message, customMessage);
});

Deno.test('InvalidCustomerException - different message', () => {
    // Arrange
    const customMessage = 'Firstname must not be empty or whitespace-only.';

    // Act
    const exception = new InvalidCustomerException(customMessage);

    // Assert
    assertEquals(exception.message, customMessage);
});

Deno.test('InvalidCustomerException - name', () => {
    // Arrange
    const exception = new InvalidCustomerException('Test message');

    // Act & Assert
    assertEquals(exception.name, 'InvalidCustomerException');
});
