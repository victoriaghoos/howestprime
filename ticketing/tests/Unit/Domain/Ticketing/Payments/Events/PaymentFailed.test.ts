import { assert, assertEquals } from '@std/assert';
import { PaymentFailed } from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('PaymentFailed - create - sets identifiers, reason, occurredOn and FQDN', () => {
	const before = Date.now();

	const event = PaymentFailed.create(
		'9d5f3b9a-4f5d-4a74-ae2c-8f0f6b6cf4f7',
		'd1b8229d-4605-40f7-bae5-b80b0055b3a1',
		'c679fd8f-67c3-46f6-9755-ee77557f13df',
		'Card declined',
	);

	const after = Date.now();

	assertEquals(event.paymentId, '9d5f3b9a-4f5d-4a74-ae2c-8f0f6b6cf4f7');
	assertEquals(event.orderId, 'd1b8229d-4605-40f7-bae5-b80b0055b3a1');
	assertEquals(event.bookingId, 'c679fd8f-67c3-46f6-9755-ee77557f13df');
	assertEquals(event.reason, 'Card declined');
	assert(event.occurredOn instanceof Date);
	assert(event.occurredOn.getTime() >= before && event.occurredOn.getTime() <= after + 1000);
	assertEquals(event.FQDN.value, 'howestprime.ticketing.payment.paymentfailed');
});
