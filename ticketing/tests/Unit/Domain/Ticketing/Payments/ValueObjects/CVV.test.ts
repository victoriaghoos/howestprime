import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	ExternalId,
	InvalidCVVException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('CVV - create - valid 3-digit value - returns instance', () => {
	const cvv = CVV.create('123');

	assertExists(cvv);
	assertEquals(cvv.value, '123');
});

Deno.test('CVV - create - valid 4-digit value - returns instance', () => {
	const cvv = CVV.create('1234');

	assertExists(cvv);
	assertEquals(cvv.value, '1234');
});

Deno.test('CVV - create - non-digit value - throws', () => {
	assertThrows(
		() => CVV.create('12a'),
		InvalidCVVException,
	);
});

Deno.test('CVV - create - invalid length - throws', () => {
	assertThrows(
		() => CVV.create('12'),
		InvalidCVVException,
	);
});

Deno.test('CVV - equals - same and different values', () => {
	const left = CVV.create('123');
	const same = CVV.create('123');
	const different = CVV.create('999');

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(ExternalId.create('ext-1')), false);
});
