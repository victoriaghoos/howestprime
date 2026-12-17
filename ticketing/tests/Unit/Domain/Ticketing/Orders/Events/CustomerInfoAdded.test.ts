import { assertEquals, assert } from '@std/assert';
import { CustomerInfoAdded } from '@/Domain/Ticketing/Orders/Events/CustomerInfoAdded.ts';

Deno.test('CustomerInfoAdded - create - sets orderId and occurredOn and FQDN', () => {
	// Arrange
	const before = Date.now();

	// Act
	const evt = CustomerInfoAdded.create('order-123');
	const after = Date.now();

	// Assert
	assertEquals(evt.orderId, 'order-123');
	assert(evt.occurredOn instanceof Date);
	const occurred = evt.occurredOn.getTime();
	assert(occurred >= before && occurred <= after + 1000);
	assertEquals(evt.FQDN.value, 'howestprime.ticketing.order.CustomerInfoAdded');
});

