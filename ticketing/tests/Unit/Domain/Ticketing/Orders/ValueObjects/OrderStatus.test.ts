import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { OrderStatus, OrderStatusState } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidOrderStatusTransitionException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('OrderStatus - create with Open state - returns instance', () => {
    // Act
    const status = OrderStatus.create(OrderStatusState.Open);

    // Assert
    assertExists(status);
    assertEquals(status.value, OrderStatusState.Open);
    assertEquals(status.isOpen(), true);
});

Deno.test('OrderStatus - create with Paid state - returns instance', () => {
    // Act
    const status = OrderStatus.create(OrderStatusState.Paid);

    // Assert
    assertExists(status);
    assertEquals(status.value, OrderStatusState.Paid);
    assertEquals(status.isPaid(), true);
});

Deno.test('OrderStatus - create with TicketReleased state - returns instance', () => {
    // Act
    const status = OrderStatus.create(OrderStatusState.TicketReleased);

    // Assert
    assertExists(status);
    assertEquals(status.value, OrderStatusState.TicketReleased);
    assertEquals(status.isTicketReleased(), true);
});

Deno.test('OrderStatus - create with Cancelled state - returns instance', () => {
    // Act
    const status = OrderStatus.create(OrderStatusState.Cancelled);

    // Assert
    assertExists(status);
    assertEquals(status.value, OrderStatusState.Cancelled);
    assertEquals(status.isCancelled(), true);
});

// ============================================
// State Check Tests
// ============================================

Deno.test('OrderStatus - state checks return correct values', () => {
    // Arrange & Act
    const open = OrderStatus.create(OrderStatusState.Open);
    const paid = OrderStatus.create(OrderStatusState.Paid);
    const released = OrderStatus.create(OrderStatusState.TicketReleased);
    const cancelled = OrderStatus.create(OrderStatusState.Cancelled);

    // Assert
    assertEquals(open.isOpen(), true);
    assertEquals(open.isPaid(), false);
    assertEquals(open.isTicketReleased(), false);
    assertEquals(open.isCancelled(), false);

    assertEquals(paid.isOpen(), false);
    assertEquals(paid.isPaid(), true);
    assertEquals(paid.isTicketReleased(), false);
    assertEquals(paid.isCancelled(), false);

    assertEquals(released.isOpen(), false);
    assertEquals(released.isPaid(), false);
    assertEquals(released.isTicketReleased(), true);
    assertEquals(released.isCancelled(), false);

    assertEquals(cancelled.isOpen(), false);
    assertEquals(cancelled.isPaid(), false);
    assertEquals(cancelled.isTicketReleased(), false);
    assertEquals(cancelled.isCancelled(), true);
});

// ============================================
// Transition Tests
// ============================================

Deno.test('OrderStatus - transition from Open to Paid - returns new Paid status', () => {
    // Arrange
    const open = OrderStatus.create(OrderStatusState.Open);
    const paid = OrderStatus.create(OrderStatusState.Paid);

    // Act
    const result = open.transitionTo(paid);

    // Assert
    assertEquals(result.value, OrderStatusState.Paid);
    assertEquals(result.isPaid(), true);
});

Deno.test('OrderStatus - transition from Open to Cancelled - returns new Cancelled status', () => {
    // Arrange
    const open = OrderStatus.create(OrderStatusState.Open);
    const cancelled = OrderStatus.create(OrderStatusState.Cancelled);

    // Act
    const result = open.transitionTo(cancelled);

    // Assert
    assertEquals(result.value, OrderStatusState.Cancelled);
    assertEquals(result.isCancelled(), true);
});

Deno.test('OrderStatus - transition from Paid to TicketReleased - returns new TicketReleased status', () => {
    // Arrange
    const paid = OrderStatus.create(OrderStatusState.Paid);
    const released = OrderStatus.create(OrderStatusState.TicketReleased);

    // Act
    const result = paid.transitionTo(released);

    // Assert
    assertEquals(result.value, OrderStatusState.TicketReleased);
    assertEquals(result.isTicketReleased(), true);
});

Deno.test('OrderStatus - invalid transition from Paid to Open - throws exception', () => {
    // Arrange
    const paid = OrderStatus.create(OrderStatusState.Paid);
    const open = OrderStatus.create(OrderStatusState.Open);

    // Act & Assert
    assertThrows(() => paid.transitionTo(open), InvalidOrderStatusTransitionException);
});

Deno.test('OrderStatus - invalid transition from Open to TicketReleased - throws exception', () => {
    // Arrange
    const open = OrderStatus.create(OrderStatusState.Open);
    const released = OrderStatus.create(OrderStatusState.TicketReleased);

    // Act & Assert
    assertThrows(() => open.transitionTo(released), InvalidOrderStatusTransitionException);
});

Deno.test('OrderStatus - invalid transition from TicketReleased to Open - throws exception', () => {
    // Arrange
    const released = OrderStatus.create(OrderStatusState.TicketReleased);
    const open = OrderStatus.create(OrderStatusState.Open);

    // Act & Assert
    assertThrows(() => released.transitionTo(open), InvalidOrderStatusTransitionException);
});

Deno.test('OrderStatus - invalid transition from Cancelled to any state - throws exception', () => {
    // Arrange
    const cancelled = OrderStatus.create(OrderStatusState.Cancelled);
    const open = OrderStatus.create(OrderStatusState.Open);
    const paid = OrderStatus.create(OrderStatusState.Paid);

    // Act & Assert
    assertThrows(() => cancelled.transitionTo(open), InvalidOrderStatusTransitionException);
    assertThrows(() => cancelled.transitionTo(paid), InvalidOrderStatusTransitionException);
});

// ============================================
// Equals Tests
// ============================================

Deno.test('OrderStatus - equals - returns true for same state', () => {
    // Arrange
    const status1 = OrderStatus.create(OrderStatusState.Open);
    const status2 = OrderStatus.create(OrderStatusState.Open);

    // Act
    const result = status1.equals(status2);

    // Assert
    assertEquals(result, true);
});

Deno.test('OrderStatus - equals - returns false for different states', () => {
    // Arrange
    const status1 = OrderStatus.create(OrderStatusState.Open);
    const status2 = OrderStatus.create(OrderStatusState.Paid);

    // Act
    const result = status1.equals(status2);

    // Assert
    assertEquals(result, false);
});

Deno.test('OrderStatus - equals - returns false when compared to different object type', () => {
    // Arrange
    const status = OrderStatus.create(OrderStatusState.Open);
    const fakeStatus = { _value: 'open' } as any;

    // Act
    const result = status.equals(fakeStatus);

    // Assert
    assertEquals(result, false);
});
