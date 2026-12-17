import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CardNumber,
	CVV,
	InvalidCardNumberException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('CardNumber - create - valid value - returns instance', () => {
	const cardNumber = CardNumber.create('4111111111111111');

	assertExists(cardNumber);
	assertEquals(cardNumber.value, '4111111111111111');
});

Deno.test('CardNumber - create - non-digit value - throws', () => {
	assertThrows(
		() => CardNumber.create('4111-1111-1111-1111'),
		InvalidCardNumberException,
	);
});

Deno.test('CardNumber - create - too short value - throws', () => {
	assertThrows(
		() => CardNumber.create('12345678901'),
		InvalidCardNumberException,
	);
});

Deno.test('CardNumber - equals - same value - returns true', () => {
	const left = CardNumber.create('4111111111111111');
	const right = CardNumber.create('4111111111111111');

	assertEquals(left.equals(right), true);
});

Deno.test('CardNumber - equals - different value - returns false', () => {
	const left = CardNumber.create('4111111111111111');
	const right = CardNumber.create('5555555555554444');

	assertEquals(left.equals(right), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
