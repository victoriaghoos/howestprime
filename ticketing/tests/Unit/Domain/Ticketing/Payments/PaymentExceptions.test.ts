import { assertEquals, assertStringIncludes } from '@std/assert';
import {
	InvalidCardNumberException,
	InvalidCVVException,
	InvalidExpiryDateException,
	InvalidExternalIdException,
	InvalidFailureReasonException,
	InvalidPaymentAmountException,
	InvalidPaymentMethodException,
	InvalidPaymentStatusException,
	InvalidPaymentStatusTransitionException,
} from '@/Domain/Ticketing/Payments/mod.ts';

Deno.test('PaymentExceptions - InvalidCardNumberException - sets name and message', () => {
	const error = new InvalidCardNumberException('abc');

	assertEquals(error.name, 'InvalidCardNumberException');
	assertStringIncludes(error.message, "Invalid card number: 'abc'");
});

Deno.test('PaymentExceptions - InvalidCVVException - sets name and message', () => {
	const error = new InvalidCVVException('1');

	assertEquals(error.name, 'InvalidCVVException');
	assertStringIncludes(error.message, "Invalid CVV: '1'");
});

Deno.test('PaymentExceptions - InvalidExpiryDateException - sets name and message', () => {
	const error = new InvalidExpiryDateException('99/99');

	assertEquals(error.name, 'InvalidExpiryDateException');
	assertStringIncludes(error.message, "Invalid expiry date: '99/99'");
});

Deno.test('PaymentExceptions - InvalidExternalIdException - sets name and message', () => {
	const error = new InvalidExternalIdException('');

	assertEquals(error.name, 'InvalidExternalIdException');
	assertStringIncludes(error.message, 'Invalid external ID');
});

Deno.test('PaymentExceptions - InvalidFailureReasonException - sets name and message', () => {
	const error = new InvalidFailureReasonException('');

	assertEquals(error.name, 'InvalidFailureReasonException');
	assertStringIncludes(error.message, 'Invalid failure reason');
});

Deno.test('PaymentExceptions - InvalidPaymentAmountException - sets name and message', () => {
	const error = new InvalidPaymentAmountException(0);

	assertEquals(error.name, 'InvalidPaymentAmountException');
	assertStringIncludes(error.message, "Invalid payment amount: '0'");
});

Deno.test('PaymentExceptions - InvalidPaymentMethodException - sets name and message', () => {
	const error = new InvalidPaymentMethodException('Cash');

	assertEquals(error.name, 'InvalidPaymentMethodException');
	assertStringIncludes(error.message, "Invalid payment method: 'Cash'");
});

Deno.test('PaymentExceptions - InvalidPaymentStatusException - sets name and message', () => {
	const error = new InvalidPaymentStatusException('created');

	assertEquals(error.name, 'InvalidPaymentStatusException');
	assertStringIncludes(error.message, "Invalid payment status: 'created'");
});

Deno.test('PaymentExceptions - InvalidPaymentStatusTransitionException - sets name and message', () => {
	const error = new InvalidPaymentStatusTransitionException('success', 'failed');

	assertEquals(error.name, 'InvalidPaymentStatusTransitionException');
	assertStringIncludes(error.message, "Invalid payment status transition from 'success' to 'failed'");
});
