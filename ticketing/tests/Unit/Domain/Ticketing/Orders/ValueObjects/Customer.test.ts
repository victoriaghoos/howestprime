import { assertEquals, assertExists } from '@std/assert';
import {
    Customer,
    CustomerSalutation,
    CustomerFirstName,
    CustomerLastName,
    CustomerEmail,
} from '@/Domain/Ticketing/Orders/mod.ts';

// ============================================
// Creation Tests
// ============================================

Deno.test('Customer - create with valid components - returns instance with all fields', () => {
    // Arrange
    const salutation = CustomerSalutation.create('Mr.');
    const firstName = CustomerFirstName.create('John');
    const lastName = CustomerLastName.create('Doe');
    const email = CustomerEmail.create('john.doe@example.com');

    // Act
    const customer = Customer.create(salutation, firstName, lastName, email);

    // Assert
    assertExists(customer);
    assertEquals(customer.salutation, salutation);
    assertEquals(customer.firstname, firstName);
    assertEquals(customer.lastname, lastName);
    assertEquals(customer.email, email);
});

Deno.test('Customer - create with Ms. salutation - stores correctly', () => {
    // Arrange
    const salutation = CustomerSalutation.create('Ms.');
    const firstName = CustomerFirstName.create('Jane');
    const lastName = CustomerLastName.create('Smith');
    const email = CustomerEmail.create('jane.smith@example.com');

    // Act
    const customer = Customer.create(salutation, firstName, lastName, email);

    // Assert
    assertEquals(customer.salutation.value, 'Ms.');
    assertEquals(customer.firstname.value, 'Jane');
    assertEquals(customer.lastname.value, 'Smith');
    assertEquals(customer.email.value, 'jane.smith@example.com');
});

// ============================================
// Behavior Tests
// ============================================

Deno.test('Customer - equals - returns true for same customer data', () => {
    // Arrange
    const salutation = CustomerSalutation.create('Mr.');
    const firstName = CustomerFirstName.create('Robert');
    const lastName = CustomerLastName.create('Johnson');
    const email = CustomerEmail.create('robert.johnson@example.com');

    const customer1 = Customer.create(salutation, firstName, lastName, email);
    const customer2 = Customer.create(salutation, firstName, lastName, email);

    // Act
    const result = customer1.equals(customer2);

    // Assert
    assertEquals(result, true);
});

Deno.test('Customer - equals - returns false for different salutations', () => {
    // Arrange
    const firstName = CustomerFirstName.create('Alice');
    const lastName = CustomerLastName.create('Brown');
    const email = CustomerEmail.create('alice.brown@example.com');

    const customer1 = Customer.create(CustomerSalutation.create('Ms.'), firstName, lastName, email);
    const customer2 = Customer.create(CustomerSalutation.create('Mx.'), firstName, lastName, email);

    // Act
    const result = customer1.equals(customer2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Customer - equals - returns false for different emails', () => {
    // Arrange
    const salutation = CustomerSalutation.create('Mr.');
    const firstName = CustomerFirstName.create('Tom');
    const lastName = CustomerLastName.create('Harris');

    const customer1 = Customer.create(
        salutation,
        firstName,
        lastName,
        CustomerEmail.create('tom.harris@example.com'),
    );
    const customer2 = Customer.create(
        salutation,
        firstName,
        lastName,
        CustomerEmail.create('tom.harris@other.com'),
    );

    // Act
    const result = customer1.equals(customer2);

    // Assert
    assertEquals(result, false);
});

Deno.test('Customer - equals - returns false when compared to different object type', () => {
    // Arrange
    const customer = Customer.create(
        CustomerSalutation.create('Mr.'),
        CustomerFirstName.create('Paul'),
        CustomerLastName.create('Miller'),
        CustomerEmail.create('paul.miller@example.com'),
    );
    const fakeCustomer = { salutation: 'Mr.' } as any;

    // Act
    const result = customer.equals(fakeCustomer);

    // Assert
    assertEquals(result, false);
});
