import { Optional } from '@domaincrafters/std';
import { assertEquals, assertExists, assertRejects } from '@std/assert';

import type { Logger, UnitOfWork } from '@/Application/Ports/mod.ts';
import type { PaymentService } from '@/Application/Ports/Gateways/mod.ts';
import {
	PayOrder,
	type PayOrderInput,
} from '@/Application/Ticketing/Payments/mod.ts';
import type { Payment, PaymentId, PaymentRepository } from '@/Domain/Ticketing/Payments/mod.ts';
import { PaymentStatusState } from '@/Domain/Ticketing/Payments/mod.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';

const validInput: PayOrderInput = {
	orderId: 'd1b8229d-4605-40f7-bae5-b80b0055b3a1',
	bookingId: 'c679fd8f-67c3-46f6-9755-ee77557f13df',
	externalId: 'ext-987654321',
	paymentMethod: 'Credit Card',
	cardNumber: '4111111111111111',
	expiryDate: '12/28',
	cvv: '123',
	amount: 29.97,
};

function createLogger(logStore?: { info: string[]; warn: string[] }): Logger {
	return {
		debug: () => {},
		info: (message: string) => {
			logStore?.info.push(message);
		},
		warn: (message: string) => {
			logStore?.warn.push(message);
		},
		error: () => {},
	};
}

Deno.test('PayOrder - execute - successful provider payment - marks as succeeded and saves twice', async () => {
	const savedPayments: Payment[] = [];
	let requestedAggregate = '';

	const paymentRepository: PaymentRepository = {
		byId: async (_id: PaymentId) => Optional.empty<Payment>(),
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: (aggregateName: string) => {
			requestedAggregate = aggregateName;
			return paymentRepository as never;
		},
		save: async (aggregate) => {
			savedPayments.push(aggregate as unknown as Payment);
		},
		remove: async () => Promise.resolve(),
	};

	const paymentRequests: Array<{ amount: number; cardNumber: string; expiryDate: string; cvv: string; paymentMethod: string }> = [];
	const paymentService: PaymentService = {
		pay: async (request) => {
			paymentRequests.push(request);
			return { success: true };
		},
	};

	const logs = { info: [] as string[], warn: [] as string[] };
	const useCase = new PayOrder(unitOfWork, paymentService, createLogger(logs));

	const paymentId = await useCase.execute(validInput);

	assertExists(paymentId);
	assertEquals(requestedAggregate, 'Payment');
	assertEquals(savedPayments.length, 2);
	const lastSavedPayment = savedPayments[1];
	assertExists(lastSavedPayment);
	assertEquals(lastSavedPayment.status.value, PaymentStatusState.Success);
	assertEquals(paymentRequests.length, 1);
	const providerRequest = paymentRequests[0];
	assertExists(providerRequest);
	assertEquals(providerRequest.amount, validInput.amount);
	assertEquals(providerRequest.cardNumber, validInput.cardNumber);
	assertEquals(providerRequest.expiryDate, validInput.expiryDate);
	assertEquals(providerRequest.cvv, validInput.cvv);
	assertEquals(providerRequest.paymentMethod, validInput.paymentMethod);
	assertEquals(logs.info.includes('Starting payment processing for order'), true);
	assertEquals(logs.info.includes('Payment succeeded'), true);
});

Deno.test('PayOrder - execute - failed provider payment with blank reason - uses fallback reason and marks failed', async () => {
	const savedPayments: Payment[] = [];

	const paymentRepository: PaymentRepository = {
		byId: async (_id: PaymentId) => Optional.empty<Payment>(),
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: () => paymentRepository as never,
		save: async (aggregate) => {
			savedPayments.push(aggregate as unknown as Payment);
		},
		remove: async () => Promise.resolve(),
	};

	const paymentService: PaymentService = {
		pay: async () => ({ success: false, failureReason: '   ' }),
	};

	const logs = { info: [] as string[], warn: [] as string[] };
	const useCase = new PayOrder(unitOfWork, paymentService, createLogger(logs));

	const paymentId = await useCase.execute(validInput);

	assertExists(paymentId);
	assertEquals(savedPayments.length, 2);
	const lastSavedPayment = savedPayments[1];
	assertExists(lastSavedPayment);
	assertEquals(lastSavedPayment.status.value, PaymentStatusState.Failed);
	assertEquals(lastSavedPayment.domainEvents.length, 1);
	const failedEvent = lastSavedPayment.domainEvents[0] as { reason?: string };
	assertEquals(failedEvent.reason, 'Unknown payment provider error');
	assertEquals(logs.warn.includes('Payment failed'), true);
});

Deno.test('PayOrder - execute - failed provider payment with reason - uses provider reason and marks failed', async () => {
	const savedPayments: Payment[] = [];

	const paymentRepository: PaymentRepository = {
		byId: async (_id: PaymentId) => Optional.empty<Payment>(),
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: () => paymentRepository as never,
		save: async (aggregate) => {
			savedPayments.push(aggregate as unknown as Payment);
		},
		remove: async () => Promise.resolve(),
	};

	const paymentService: PaymentService = {
		pay: async () => ({ success: false, failureReason: 'Card declined' }),
	};

	const logs = { info: [] as string[], warn: [] as string[] };
	const useCase = new PayOrder(unitOfWork, paymentService, createLogger(logs));

	const paymentId = await useCase.execute(validInput);

	assertExists(paymentId);
	assertEquals(savedPayments.length, 2);
	const lastSavedPayment = savedPayments[1];
	assertExists(lastSavedPayment);
	assertEquals(lastSavedPayment.status.value, PaymentStatusState.Failed);
	assertEquals(lastSavedPayment.domainEvents.length, 1);
	const failedEvent = lastSavedPayment.domainEvents[0] as { reason?: string };
	assertEquals(failedEvent.reason, 'Card declined');
	assertEquals(logs.warn.includes('Payment failed'), true);
});

Deno.test('PayOrder - execute - invalid input amount - throws DomainException', async () => {
	const paymentRepository: PaymentRepository = {
		byId: async (_id: PaymentId) => Optional.empty<Payment>(),
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: () => paymentRepository as never,
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const paymentService: PaymentService = {
		pay: async () => ({ success: true }),
	};

	const useCase = new PayOrder(unitOfWork, paymentService, createLogger());

	await assertRejects(
		() => useCase.execute({ ...validInput, amount: 0 }),
		DomainException,
	);
});
