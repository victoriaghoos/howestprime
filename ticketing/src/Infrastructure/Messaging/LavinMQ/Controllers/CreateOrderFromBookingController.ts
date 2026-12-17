// Implements the AmqpController port to handle BookingOpened messages from microservice movies and trigger the CreateOrderFromBooking use case.
import type { UseCase } from '@/Application/Ports/mod.ts';
import type { CreateOrderFromBookingInput } from '@/Application/Ticketing/Orders/mod.ts';
import type { AmqpController } from '@/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';
import type { BookingOpened } from '@/Infrastructure/Messaging/LavinMQ/Messages/BookingOpened.ts';

export class CreateOrderFromBookingController implements AmqpController<BookingOpened> {
	constructor(
		private readonly _useCase: UseCase<CreateOrderFromBookingInput, string>,
	) {}

	async handle(message: BookingOpened): Promise<void> {
		// Coerce seat numbers to integers in case the incoming message contains strings
		const seatNumbers = Array.isArray(message.seatNumbers)
			? message.seatNumbers.map(s => typeof s === 'string' ? parseInt(s, 10) : s)
			: [];

		await this._useCase.execute({
			bookingId: message.bookingId,
			movieId: message.movieId,
			room: message.room,
			showtime: new Date(message.showtime),
			standardVisitors: message.standardVisitors,
			discountedVisitors: message.discountedVisitors,
			seatNumbers,
		});
	}
}
