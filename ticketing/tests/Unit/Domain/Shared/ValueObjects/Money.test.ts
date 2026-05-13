import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    InvalidMoneyException,
    Money,
} from '@/Domain/Shared/mod.ts'; 

// ============================================
// Creation Tests
// ============================================

Deno.test('Money - create with valid amount - returns instance', () => {
    // Arrange & Act
    const money = Money.create(10.5);

    // Assert
    assertExists(money);
    assertEquals(money.value, 10.5);
});

Deno.test('Money - create with zero - returns instance', () => {
    // Arrange & Act
    const money = Money.create(0);

    // Assert
    assertExists(money);
    assertEquals(money.value, 0);
});

Deno.test('Money - create with negative amount - throws exception and sets correct properties', () => {
    // Act & Assert
    const error = assertThrows(
        () => Money.create(-5),
        InvalidMoneyException,
    );
    assertEquals(error.message, "Money amount must be greater than or equal to 0. Received: -5.");
    assertEquals(error.name, "InvalidMoneyException");
});

Deno.test('Money - create with Infinity - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => Money.create(Infinity),
        InvalidMoneyException,
    );
});

Deno.test('Money - create with NaN - throws exception', () => {
    // Act & Assert
    assertThrows(
        () => Money.create(NaN),
        InvalidMoneyException,
    );
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('Money - equals - returns true for same amount', () => {
    // Arrange
    const money1 = Money.create(25.99);
    const money2 = Money.create(25.99);

    // Act
    const result = money1.equals(money2);

    // Assert
    assertEquals(result, true);
});

Deno.test('Money - equals - returns false for different amount', () => {
    // Arrange
    const money1 = Money.create(25.99);
    const money2 = Money.create(10.00);

    // Act
    const result = money1.equals(money2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Money - equals - returns false when compared to a different object type', () => {
    // Arrange
    const money = Money.create(25.99);
    const fakeMoney = { _amount: 25.99 } as any; 

    // Act
    const result = money.equals(fakeMoney);

    // Assert
    assertEquals(result, false);
});

Deno.test('Money - toString - returns string formatted to two decimals', () => {
    // Arrange
    const money = Money.create(15.5);

    // Act
    const result = money.toString();

    // Assert
    assertEquals(result, '15.50');
});