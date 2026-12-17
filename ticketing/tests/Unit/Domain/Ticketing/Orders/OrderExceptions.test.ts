import { assertEquals } from '@std/assert';
import {
    InvalidOrderStatusTransitionException,
    InvalidSeatNumberException,
    InvalidSeatCountException,
    InvalidRoomException,
    InvalidCustomerException,
    OrderMustHaveAtLeastOneTicketException,
    CannotAddCustomerWhenNotOpenException,
    CustomerMustAgreeToTermsException,
    OrderNotOpenException,
    CannotPayWithoutCustomerException,
    TicketsNotPaidException,
    CannotCancelUnlessOpenException,
    OrderNotFoundException,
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

Deno.test('OrderMustHaveAtLeastOneTicketException - message', () => {
    // Act
    const exception = new OrderMustHaveAtLeastOneTicketException();

    // Assert
    assertEquals(exception.message, 'An order must have at least one ticket.');
});

Deno.test('OrderMustHaveAtLeastOneTicketException - name', () => {
    // Act
    const exception = new OrderMustHaveAtLeastOneTicketException();

    // Assert
    assertEquals(exception.name, 'OrderMustHaveAtLeastOneTicketException');
});

Deno.test('CannotAddCustomerWhenNotOpenException - message', () => {
    // Act
    const exception = new CannotAddCustomerWhenNotOpenException();

    // Assert
    assertEquals(
        exception.message,
        'Customer information can only be added when the order is open.',
    );
});

Deno.test('CannotAddCustomerWhenNotOpenException - name', () => {
    // Act
    const exception = new CannotAddCustomerWhenNotOpenException();

    // Assert
    assertEquals(exception.name, 'CannotAddCustomerWhenNotOpenException');
});

Deno.test('CustomerMustAgreeToTermsException - message', () => {
    // Act
    const exception = new CustomerMustAgreeToTermsException();

    // Assert
    assertEquals(exception.message, 'Customer must agree to the terms and conditions.');
});

Deno.test('CustomerMustAgreeToTermsException - name', () => {
    // Act
    const exception = new CustomerMustAgreeToTermsException();

    // Assert
    assertEquals(exception.name, 'CustomerMustAgreeToTermsException');
});

Deno.test('OrderNotOpenException - message', () => {
    // Act
    const exception = new OrderNotOpenException();

    // Assert
    assertEquals(exception.message, 'Only open orders can be marked as paid.');
});

Deno.test('OrderNotOpenException - name', () => {
    // Act
    const exception = new OrderNotOpenException();

    // Assert
    assertEquals(exception.name, 'OrderNotOpenException');
});

Deno.test('CannotPayWithoutCustomerException - message', () => {
    // Act
    const exception = new CannotPayWithoutCustomerException();

    // Assert
    assertEquals(exception.message, 'Cannot pay an order without accepted terms and customer info.');
});

Deno.test('CannotPayWithoutCustomerException - name', () => {
    // Act
    const exception = new CannotPayWithoutCustomerException();

    // Assert
    assertEquals(exception.name, 'CannotPayWithoutCustomerException');
});

Deno.test('TicketsNotPaidException - message', () => {
    // Act
    const exception = new TicketsNotPaidException();

    // Assert
    assertEquals(exception.message, 'Tickets can only be released when the order is paid.');
});

Deno.test('TicketsNotPaidException - name', () => {
    // Act
    const exception = new TicketsNotPaidException();

    // Assert
    assertEquals(exception.name, 'TicketsNotPaidException');
});

Deno.test('CannotCancelUnlessOpenException - message', () => {
    // Act
    const exception = new CannotCancelUnlessOpenException();

    // Assert
    assertEquals(exception.message, 'Only open orders can be cancelled.');
});

Deno.test('CannotCancelUnlessOpenException - name', () => {
    // Act
    const exception = new CannotCancelUnlessOpenException();

    // Assert
    assertEquals(exception.name, 'CannotCancelUnlessOpenException');
});

Deno.test('OrderNotFoundException - message with booking id', () => {
    // Arrange
    const bookingId = 'booking-123';

    // Act
    const exception = new OrderNotFoundException(bookingId);

    // Assert
    assertEquals(exception.message, 'Order with ID "booking-123" not found.');
});

Deno.test('OrderNotFoundException - name', () => {
    // Act
    const exception = new OrderNotFoundException('order-456');

    // Assert
    assertEquals(exception.name, 'OrderNotFoundException');
});
