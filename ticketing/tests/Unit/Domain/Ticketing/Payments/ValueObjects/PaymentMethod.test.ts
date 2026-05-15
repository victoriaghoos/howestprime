import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	InvalidPaymentMethodException,
	PaymentMethod,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('PaymentMethod - create - Credit Card - returns instance', () => {
	const method = PaymentMethod.create('Credit Card');

	assertExists(method);
	assertEquals(method.value, 'Credit Card');
});

Deno.test('PaymentMethod - create - Bank Transfer - returns instance', () => {
	const method = PaymentMethod.create('Bank Transfer');

	assertExists(method);
	assertEquals(method.value, 'Bank Transfer');
});

Deno.test('PaymentMethod - create - unsupported method - throws', () => {
	assertThrows(
		() => PaymentMethod.create('PayPal'),
		InvalidPaymentMethodException,
	);
});

Deno.test('PaymentMethod - equals - same and different values', () => {
	const left = PaymentMethod.create('Credit Card');
	const same = PaymentMethod.create('Credit Card');
	const different = PaymentMethod.create('Bank Transfer');

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
