import { Optional } from '@domaincrafters/std';
import { assertEquals, assertRejects } from '@std/assert';

import type { Logger, UnitOfWork } from '@/Application/Ports/mod.ts';
import {
	AddCustomerToOrder,
	type AddCustomerToOrderInput,
} from '@/Application/Ticketing/Orders/AddCustomerToOrder.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';
import type { Order, OrderId, OrderRepository } from '@/Domain/Ticketing/Orders/mod.ts';

Deno.test('[Unit] - AddCustomerToOrder - execute - existing order - adds customer and saves order', async () => {
	// Arrange
	const input: AddCustomerToOrderInput = {
		orderId: '550e8400-e29b-41d4-a716-446655440000',
		salutation: 'Mr.',
		firstName: 'John',
		lastName: 'Doe',
		email: 'john.doe@example.com',
		agreeToTerms: true,
	};

	let byIdCalled = false;
	let addCustomerCalled = false;
	let addCustomerAgreeToTerms = false;
	let saveCalled = false;
	let loggedMessages: string[] = [];

	const mockOrder = {
		addCustomer: (_customer: unknown, agreeToTerms: boolean) => {
			addCustomerCalled = true;
			addCustomerAgreeToTerms = agreeToTerms;
		},
	};

	const orderRepository: OrderRepository = {
		byId: async (_id: OrderId) => {
			byIdCalled = true;
			return Optional.of<Order>(mockOrder as unknown as Order);
		},
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: () => orderRepository as never,
		save: async () => {
			saveCalled = true;
		},
		remove: async () => Promise.resolve(),
	};

	const logger: Logger = {
		debug: () => {},
		info: (message: string) => {
			loggedMessages.push(message);
		},
		warn: () => {},
		error: () => {},
	};

	const useCase = new AddCustomerToOrder(unitOfWork, logger);

	// Act
	await useCase.execute(input);

	// Assert
	assertEquals(byIdCalled, true);
	assertEquals(addCustomerCalled, true);
	assertEquals(addCustomerAgreeToTerms, true);
	assertEquals(saveCalled, true);
	assertEquals(loggedMessages.includes('Adding customer to order'), true);
	assertEquals(loggedMessages.includes('Customer successfully added to order'), true);
});

Deno.test('[Unit] - AddCustomerToOrder - execute - missing order - throws DomainException and does not save', async () => {
	// Arrange
	const input: AddCustomerToOrderInput = {
		orderId: '550e8400-e29b-41d4-a716-446655440001',
		salutation: 'Ms.',
		firstName: 'Jane',
		lastName: 'Doe',
		email: 'jane.doe@example.com',
		agreeToTerms: true,
	};

	let saveCalled = false;

	const orderRepository: OrderRepository = {
		byId: async (_id: OrderId) => Optional.empty<Order>(),
		save: async () => Promise.resolve(),
		remove: async () => Promise.resolve(),
	};

	const unitOfWork: UnitOfWork = {
		do: async <T>(action: () => Promise<T>): Promise<T> => await action(),
		getRepository: () => orderRepository as never,
		save: async () => {
			saveCalled = true;
		},
		remove: async () => Promise.resolve(),
	};

	const logger: Logger = {
		debug: () => {},
		info: () => {},
		warn: () => {},
		error: () => {},
	};

	const useCase = new AddCustomerToOrder(unitOfWork, logger);

	// Act & Assert
	await assertRejects(
		() => useCase.execute(input),
		DomainException,
		`Order with ID ${input.orderId} not found.`,
	);

	assertEquals(saveCalled, false);
});
