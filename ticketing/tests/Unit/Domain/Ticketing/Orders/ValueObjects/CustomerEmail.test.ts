import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { CustomerEmail } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidCustomerException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('CustomerEmail - create with valid email - returns instance', () => {
    // Act
    const email = CustomerEmail.create('john.doe@example.com');

    // Assert
    assertExists(email);
    assertEquals(email.value, 'john.doe@example.com');
});

Deno.test('CustomerEmail - create with surrounding whitespace - trims whitespace', () => {
    // Act
    const email = CustomerEmail.create('  jane.smith@example.org  ');

    // Assert
    assertExists(email);
    assertEquals(email.value, 'jane.smith@example.org');
});

Deno.test('CustomerEmail - create with empty string - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerEmail.create(''),
        InvalidCustomerException,
    );
});

Deno.test('CustomerEmail - create with whitespace only - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerEmail.create('   '),
        InvalidCustomerException,
    );
});

Deno.test('CustomerEmail - create without @ symbol - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerEmail.create('invalidemail.com'),
        InvalidCustomerException,
    );
});

Deno.test('CustomerEmail - create without domain - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerEmail.create('user@'),
        InvalidCustomerException,
    );
});

Deno.test('CustomerEmail - create with spaces - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerEmail.create('user name@example.com'),
        InvalidCustomerException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('CustomerEmail - equals - returns true for same email', () => {
    // Arrange
    const email1 = CustomerEmail.create('alice@example.com');
    const email2 = CustomerEmail.create('alice@example.com');

    // Act
    const result = email1.equals(email2);

    // Assert
    assertEquals(result, true);
});

Deno.test('CustomerEmail - equals - returns false for different emails', () => {
    // Arrange
    const email1 = CustomerEmail.create('alice@example.com');
    const email2 = CustomerEmail.create('bob@example.com');

    // Act
    const result = email1.equals(email2);

    // Assert
    assertEquals(result, false);
});

Deno.test('CustomerEmail - equals - returns false when compared to different object type', () => {
    // Arrange
    const email = CustomerEmail.create('test@example.com');
    const fakeEmail = { _value: 'test@example.com' } as any;

    // Act
    const result = email.equals(fakeEmail);

    // Assert
    assertEquals(result, false);
});
