import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { CustomerSalutation } from '@/Domain/Ticketing/Orders/mod.ts';
import { InvalidCustomerException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('CustomerSalutation - create with "Mr." - returns instance', () => {
    // Act
    const salutation = CustomerSalutation.create('Mr.');

    // Assert
    assertExists(salutation);
    assertEquals(salutation.value, 'Mr.');
});

Deno.test('CustomerSalutation - create with "Ms." - returns instance', () => {
    // Act
    const salutation = CustomerSalutation.create('Ms.');

    // Assert
    assertExists(salutation);
    assertEquals(salutation.value, 'Ms.');
});

Deno.test('CustomerSalutation - create with "Mx." - returns instance', () => {
    // Act
    const salutation = CustomerSalutation.create('Mx.');

    // Assert
    assertExists(salutation);
    assertEquals(salutation.value, 'Mx.');
});

Deno.test('CustomerSalutation - create with invalid salutation - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerSalutation.create('Sir'),
        InvalidCustomerException,
    );
});

Deno.test('CustomerSalutation - create with lowercase "mr." - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerSalutation.create('mr.'),
        InvalidCustomerException,
    );
});

Deno.test('CustomerSalutation - create with empty string - throws InvalidCustomerException', () => {
    // Act & Assert
    assertThrows(
        () => CustomerSalutation.create(''),
        InvalidCustomerException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('CustomerSalutation - equals - returns true for same salutation', () => {
    // Arrange
    const sal1 = CustomerSalutation.create('Mr.');
    const sal2 = CustomerSalutation.create('Mr.');

    // Act
    const result = sal1.equals(sal2);

    // Assert
    assertEquals(result, true);
});

Deno.test('CustomerSalutation - equals - returns false for different salutations', () => {
    // Arrange
    const sal1 = CustomerSalutation.create('Mr.');
    const sal2 = CustomerSalutation.create('Ms.');

    // Act
    const result = sal1.equals(sal2);

    // Assert
    assertEquals(result, false);
});

Deno.test('CustomerSalutation - equals - returns false when compared to different object type', () => {
    // Arrange
    const salutation = CustomerSalutation.create('Mr.');
    const fakeSalutation = { _value: 'Mr.' } as any;

    // Act
    const result = salutation.equals(fakeSalutation);

    // Assert
    assertEquals(result, false);
});
