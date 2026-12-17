import { assertEquals, assert } from '@std/assert';
import { OrderPaid } from '@/Domain/Ticketing/Orders/Events/OrderPaid.ts';

Deno.test('OrderPaid - create - sets orderId, bookingId, occurredOn and FQDN', () => {
	const before = Date.now();

	const event = OrderPaid.create(
		'd1b8229d-4605-40f7-bae5-b80b0055b3a1',
		'c679fd8f-67c3-46f6-9755-ee77557f13df',
	);

	const after = Date.now();

	assertEquals(event.orderId, 'd1b8229d-4605-40f7-bae5-b80b0055b3a1');
	assertEquals(event.bookingId, 'c679fd8f-67c3-46f6-9755-ee77557f13df');
	assert(event.occurredOn instanceof Date);
	assert(event.occurredOn.getTime() >= before && event.occurredOn.getTime() <= after + 1000);
	assertEquals(event.FQDN.value, 'howestprime.ticketing.order.OrderPaid');
});
