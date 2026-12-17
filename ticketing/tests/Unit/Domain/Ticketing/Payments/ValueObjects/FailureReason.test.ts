import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	FailureReason,
	InvalidFailureReasonException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('FailureReason - create - valid value - returns instance', () => {
	const failureReason = FailureReason.create('Card declined by provider');

	assertExists(failureReason);
	assertEquals(failureReason.value, 'Card declined by provider');
});

Deno.test('FailureReason - create - empty value - throws', () => {
	assertThrows(
		() => FailureReason.create(''),
		InvalidFailureReasonException,
	);
});

Deno.test('FailureReason - create - whitespace value - throws', () => {
	assertThrows(
		() => FailureReason.create('   '),
		InvalidFailureReasonException,
	);
});

Deno.test('FailureReason - equals - same and different values', () => {
	const left = FailureReason.create('Card declined');
	const same = FailureReason.create('Card declined');
	const different = FailureReason.create('Timeout');

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
