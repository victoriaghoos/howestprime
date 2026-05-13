import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { CustomerLastName } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidCustomerException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('CustomerLastName - create with valid name - returns instance', () => {
    // Act
    const lastName = CustomerLastName.create('Smith');

    // Assert
    assertExists(lastName);
    assertEquals(lastName.value, 'Smith');
});

Deno.test('CustomerLastName - create with surrounding whitespace - trims whitespace', () => {
    // Act
    const lastName = CustomerLastName.create('  Johnson  ');

    // Assert
    assertExists(lastName);
    assertEquals(lastName.value, 'Johnson');
});

Deno.test('CustomerLastName - create with empty string - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerLastName.create(''),
        InvalidCustomerException,
    );
});

Deno.test('CustomerLastName - create with whitespace only - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerLastName.create('   '),
        InvalidCustomerException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('CustomerLastName - equals - returns true for same name', () => {
    // Arrange
    const name1 = CustomerLastName.create('Williams');
    const name2 = CustomerLastName.create('Williams');

    // Act
    const result = name1.equals(name2);

    // Assert
    assertEquals(result, true);
});

Deno.test('CustomerLastName - equals - returns false for different names', () => {
    // Arrange
    const name1 = CustomerLastName.create('Williams');
    const name2 = CustomerLastName.create('Brown');

    // Act
    const result = name1.equals(name2);

    // Assert
    assertEquals(result, false);
});

Deno.test('CustomerLastName - equals - returns false when compared to different object type', () => {
    // Arrange
    const lastName = CustomerLastName.create('Smith');
    const fakeName = { _value: 'Smith' } as any;

    // Act
    const result = lastName.equals(fakeName);

    // Assert
    assertEquals(result, false);
});
