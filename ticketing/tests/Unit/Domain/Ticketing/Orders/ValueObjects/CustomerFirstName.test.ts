import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { CustomerFirstName } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidCustomerException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('CustomerFirstName - create with valid name - returns instance', () => {
    // Act
    const firstName = CustomerFirstName.create('John');

    // Assert
    assertExists(firstName);
    assertEquals(firstName.value, 'John');
});

Deno.test('CustomerFirstName - create with surrounding whitespace - trims whitespace', () => {
    // Act
    const firstName = CustomerFirstName.create('  Jane  ');

    // Assert
    assertExists(firstName);
    assertEquals(firstName.value, 'Jane');
});

Deno.test('CustomerFirstName - create with empty string - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerFirstName.create(''),
        InvalidCustomerException,
    );
});

Deno.test('CustomerFirstName - create with whitespace only - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerFirstName.create('   '),
        InvalidCustomerException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('CustomerFirstName - equals - returns true for same name', () => {
    // Arrange
    const name1 = CustomerFirstName.create('Alice');
    const name2 = CustomerFirstName.create('Alice');

    // Act
    const result = name1.equals(name2);

    // Assert
    assertEquals(result, true);
});

Deno.test('CustomerFirstName - equals - returns false for different names', () => {
    // Arrange
    const name1 = CustomerFirstName.create('Alice');
    const name2 = CustomerFirstName.create('Bob');

    // Act
    const result = name1.equals(name2);

    // Assert
    assertEquals(result, false);
});

Deno.test('CustomerFirstName - equals - returns false when compared to different object type', () => {
    // Arrange
    const firstName = CustomerFirstName.create('John');
    const fakeName = { _value: 'John' } as any;

    // Act
    const result = firstName.equals(fakeName);

    // Assert
    assertEquals(result, false);
});
