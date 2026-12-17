import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	InvalidPaymentAmountException,
	PaymentAmount,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('PaymentAmount - create - positive value - returns instance', () => {
	const amount = PaymentAmount.create(29.97);

	assertExists(amount);
	assertEquals(amount.value, 29.97);
});

Deno.test('PaymentAmount - create - zero - throws', () => {
	assertThrows(
		() => PaymentAmount.create(0),
		InvalidPaymentAmountException,
	);
});

Deno.test('PaymentAmount - create - negative - throws', () => {
	assertThrows(
		() => PaymentAmount.create(-1),
		InvalidPaymentAmountException,
	);
});

Deno.test('PaymentAmount - create - NaN - throws', () => {
	assertThrows(
		() => PaymentAmount.create(Number.NaN),
		InvalidPaymentAmountException,
	);
});

Deno.test('PaymentAmount - equals - same and different values', () => {
	const left = PaymentAmount.create(10);
	const same = PaymentAmount.create(10);
	const different = PaymentAmount.create(20);

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
