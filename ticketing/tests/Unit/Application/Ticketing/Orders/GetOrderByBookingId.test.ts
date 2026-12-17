import { Optional } from '@domaincrafters/std';
import { assertEquals, assertRejects } from '@std/assert';

import type { GetOrderByBookingIdQueryPort } from '@/Application/Ports/Queries/GetOrderByBookingIdQueryPort.ts';
import {
	GetOrderByBookingId,
	type GetOrderByBookingIdInput,
} from '@/Application/Ticketing/Orders/GetOrderByBookingId.ts';
import type { OrderData } from '@/Application/Ticketing/Orders/OrderData.ts';
import { OrderNotFoundException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

Deno.test('[Unit] - GetOrderByBookingId - execute - existing order - returns order data', async () => {
	// Arrange
	const input: GetOrderByBookingIdInput = {
		bookingId: '550e8400-e29b-41d4-a716-446655440010',
	};

	const expected: OrderData = {
		id: '550e8400-e29b-41d4-a716-446655440011',
		bookingId: input.bookingId,
		status: 'Open',
		price: 29.97,
		agreeToTerms: true,
		customer: {
			salutation: 'Mr.',
			firstname: 'John',
			lastname: 'Doe',
			email: 'john.doe@example.com',
		},
		tickets: [
			{
				ticketId: 't-001',
				seatNumber: 7,
				visitorType: 'Adult',
				price: 14.99,
				movieId: '550e8400-e29b-41d4-a716-446655440012',
				room: 'Room 1',
				showtime: new Date('2026-05-14T19:30:00Z'),
			},
		],
	};

	let queriedBookingId = '';
	const query: GetOrderByBookingIdQueryPort = {
		fetch: async (bookingId: string) => {
			queriedBookingId = bookingId;
			return Optional.of<OrderData>(expected);
		},
	};

	const useCase = new GetOrderByBookingId(query);

	// Act
	const result = await useCase.execute(input);

	// Assert
	assertEquals(queriedBookingId, input.bookingId);
	assertEquals(result, expected);
});

Deno.test('[Unit] - GetOrderByBookingId - execute - missing order - throws OrderNotFoundException', async () => {
	// Arrange
	const input: GetOrderByBookingIdInput = {
		bookingId: '550e8400-e29b-41d4-a716-446655440099',
	};

	const query: GetOrderByBookingIdQueryPort = {
		fetch: async () => Optional.empty<OrderData>(),
	};

	const useCase = new GetOrderByBookingId(query);

	// Act & Assert
	await assertRejects(
		() => useCase.execute(input),
		OrderNotFoundException,
		`Order with ID "${input.bookingId}" not found.`,
	);
});
