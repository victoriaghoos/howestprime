import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	ExternalId,
	InvalidExternalIdException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('ExternalId - create - valid value - returns instance', () => {
	const externalId = ExternalId.create('ext-987654321');

	assertExists(externalId);
	assertEquals(externalId.value, 'ext-987654321');
});

Deno.test('ExternalId - create - empty value - throws', () => {
	assertThrows(
		() => ExternalId.create(''),
		InvalidExternalIdException,
	);
});

Deno.test('ExternalId - create - whitespace value - throws', () => {
	assertThrows(
		() => ExternalId.create('   '),
		InvalidExternalIdException,
	);
});

Deno.test('ExternalId - equals - same and different values', () => {
	const left = ExternalId.create('ext-1');
	const same = ExternalId.create('ext-1');
	const different = ExternalId.create('ext-2');

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
