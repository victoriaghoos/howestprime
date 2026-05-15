import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	ExpiryDate,
	InvalidExpiryDateException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('ExpiryDate - create - valid MM/YY - returns instance', () => {
	const expiryDate = ExpiryDate.create('12/28');

	assertExists(expiryDate);
	assertEquals(expiryDate.value, '12/28');
});

Deno.test('ExpiryDate - create - valid MM/YYYY - returns instance', () => {
	const expiryDate = ExpiryDate.create('11/2028');

	assertExists(expiryDate);
	assertEquals(expiryDate.value, '11/2028');
});

Deno.test('ExpiryDate - create - invalid month - throws', () => {
	assertThrows(
		() => ExpiryDate.create('13/28'),
		InvalidExpiryDateException,
	);
});

Deno.test('ExpiryDate - create - invalid format - throws', () => {
	assertThrows(
		() => ExpiryDate.create('2028/12'),
		InvalidExpiryDateException,
	);
});

Deno.test('ExpiryDate - equals - same and different values', () => {
	const left = ExpiryDate.create('12/28');
	const same = ExpiryDate.create('12/28');
	const different = ExpiryDate.create('11/2028');

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
