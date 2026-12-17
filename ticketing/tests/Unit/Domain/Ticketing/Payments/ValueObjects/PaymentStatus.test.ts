import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CVV,
	InvalidPaymentStatusException,
	InvalidPaymentStatusTransitionException,
	PaymentStatus,
	PaymentStatusState,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('PaymentStatus - create - pending status - returns instance', () => {
	const status = PaymentStatus.create(PaymentStatusState.Pending);

	assertExists(status);
	assertEquals(status.value, PaymentStatusState.Pending);
});

Deno.test('PaymentStatus - create - invalid status string - throws', () => {
	assertThrows(
		() => PaymentStatus.create('processing'),
		InvalidPaymentStatusException,
	);
});

Deno.test('PaymentStatus - transitionTo - pending to success - allowed', () => {
	const from = PaymentStatus.create(PaymentStatusState.Pending);
	const to = PaymentStatus.create(PaymentStatusState.Success);

	const result = from.transitionTo(to);

	assertEquals(result.value, PaymentStatusState.Success);
});

Deno.test('PaymentStatus - transitionTo - pending to failed - allowed', () => {
	const from = PaymentStatus.create(PaymentStatusState.Pending);
	const to = PaymentStatus.create(PaymentStatusState.Failed);

	const result = from.transitionTo(to);

	assertEquals(result.value, PaymentStatusState.Failed);
});

Deno.test('PaymentStatus - transitionTo - success to failed - throws', () => {
	const from = PaymentStatus.create(PaymentStatusState.Success);
	const to = PaymentStatus.create(PaymentStatusState.Failed);

	assertThrows(
		() => from.transitionTo(to),
		InvalidPaymentStatusTransitionException,
	);
});

Deno.test('PaymentStatus - equals - same and different values', () => {
	const left = PaymentStatus.create(PaymentStatusState.Pending);
	const same = PaymentStatus.create(PaymentStatusState.Pending);
	const different = PaymentStatus.create(PaymentStatusState.Success);

	assertEquals(left.equals(same), true);
	assertEquals(left.equals(different), false);
	assertEquals(left.equals(CVV.create('123')), false);
});
