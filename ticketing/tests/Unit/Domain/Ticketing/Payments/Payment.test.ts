import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
	CardNumber,
	CVV,
	ExpiryDate,
	ExternalId,
	FailureReason,
	InvalidPaymentStatusTransitionException,
	Payment,
	PaymentAmount,
	PaymentFailed,
	PaymentMethod,
	PaymentStatusState,
	PaymentSucceeded,
} from '@/Domain/Ticketing/Payments/mod.ts';
import { BookingId, OrderId } from '@/Domain/Ticketing/Orders/mod.ts';

function createPayment(): Payment {
	return Payment.create(
		OrderId.create('d1b8229d-4605-40f7-bae5-b80b0055b3a1'),
		BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'),
		ExternalId.create('ext-987654321'),
		PaymentMethod.create('Credit Card'),
		CardNumber.create('4111111111111111'),
		ExpiryDate.create('12/28'),
		CVV.create('123'),
		PaymentAmount.create(29.97),
	);
}

Deno.test('Payment - create - initializes payment in pending status with expected values', () => {
	const payment = createPayment();

	assertExists(payment.id);
	assertEquals(payment.paymentId.value, payment.id.value);
	assertEquals(payment.orderId.value, 'd1b8229d-4605-40f7-bae5-b80b0055b3a1');
	assertEquals(payment.bookingId.value, 'c679fd8f-67c3-46f6-9755-ee77557f13df');
	assertEquals(payment.externalId.value, 'ext-987654321');
	assertEquals(payment.method.value, 'Credit Card');
	assertEquals(payment.cardNumber.value, '4111111111111111');
	assertEquals(payment.expiryDate.value, '12/28');
	assertEquals(payment.cvv.value, '123');
	assertEquals(payment.amount.value, 29.97);
	assertEquals(payment.status.value, PaymentStatusState.Pending);
});

Deno.test('Payment - markAsSucceeded - transitions status and raises PaymentSucceeded event', () => {
	const payment = createPayment();

	payment.markAsSucceeded();

	assertEquals(payment.status.value, PaymentStatusState.Success);
	assertEquals(payment.hasDomainEvents(), true);
	assertEquals(payment.domainEvents.length, 1);

	const event = payment.domainEvents[0] as PaymentSucceeded;
	assertEquals(event.paymentId, payment.id.value);
	assertEquals(event.orderId, payment.orderId.value);
	assertEquals(event.bookingId, payment.bookingId.value);
	assertEquals(event.FQDN.value, 'howestprime.ticketing.payment.paymentsuccess');
});

Deno.test('Payment - markAsFailed - transitions status and raises PaymentFailed event', () => {
	const payment = createPayment();

	payment.markAsFailed(FailureReason.create('Card declined'));

	assertEquals(payment.status.value, PaymentStatusState.Failed);
	assertEquals(payment.hasDomainEvents(), true);
	assertEquals(payment.domainEvents.length, 1);

	const event = payment.domainEvents[0] as PaymentFailed;
	assertEquals(event.paymentId, payment.id.value);
	assertEquals(event.orderId, payment.orderId.value);
	assertEquals(event.bookingId, payment.bookingId.value);
	assertEquals(event.reason, 'Card declined');
	assertEquals(event.FQDN.value, 'howestprime.ticketing.payment.paymentfailed');
});

Deno.test('Payment - markAsSucceeded twice - throws InvalidPaymentStatusTransitionException', () => {
	const payment = createPayment();

	payment.markAsSucceeded();

	assertThrows(
		() => payment.markAsSucceeded(),
		InvalidPaymentStatusTransitionException,
	);
});

Deno.test('Payment - markAsFailed after success - throws InvalidPaymentStatusTransitionException', () => {
	const payment = createPayment();

	payment.markAsSucceeded();

	assertThrows(
		() => payment.markAsFailed(FailureReason.create('Late failure')),
		InvalidPaymentStatusTransitionException,
	);
});
