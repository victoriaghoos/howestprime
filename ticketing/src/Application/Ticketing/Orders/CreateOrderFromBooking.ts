// Creates an order from a booking and resolved movie data.
import type { Logger, UnitOfWork, UseCase } from '@/Application/Ports/mod.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';
import { Movie, type MovieRepository } from '@/Domain/Ticketing/Movies/mod.ts';
import {
    BookingId,
    InvalidSeatCountException,
    MovieInfo,
    Order,
    Seat,
    Ticket,
    VisitorType,
} from '@/Domain/Ticketing/Orders/mod.ts';

export interface CreateOrderFromBookingInput {
    bookingId: string;
    movieId: string;
    room: string;
    showtime: Date;
    standardVisitors: number;
    discountedVisitors: number;
    seatNumbers: number[];
}

export class CreateOrderFromBooking implements UseCase<CreateOrderFromBookingInput, string> {
    constructor(
        private readonly _unitOfWork: UnitOfWork,
        private readonly _logger: Logger,
    ) {}

    async execute(input: CreateOrderFromBookingInput): Promise<string> {
        this._logger.info('Creating order from booking', { bookingId: input.bookingId });

        return await this._unitOfWork.do<string>(async () => {
            const movieRepo = this._unitOfWork.getRepository<MovieRepository>(Movie.name);
            const movieOpt = await movieRepo.byExternalMovieId(input.movieId);

            if (!movieOpt.isPresent) {
                throw new DomainException(
                    `Movie with ID ${input.movieId} not found in Ticketing database.`,
                );
            }
            const movie = movieOpt.getOrThrow(
                `Movie with id '${input.movieId}' should be present.`,
            );

            const movieInfo = MovieInfo.create(
                movie.externalMovieId,
                movie.title,
                movie.duration,
                movie.genres,
                movie.posterUrl,
                movie.ageRating,
                movie.price,
            );

            const totalVisitors = input.standardVisitors + input.discountedVisitors;
            if (input.seatNumbers.length !== totalVisitors) {
                throw new InvalidSeatCountException(totalVisitors, input.seatNumbers.length);
            }

            const tickets: Ticket[] = [];
            let seatIndex = 0;

            for (let i = 0; i < input.standardVisitors; i++) {
                const seat = Seat.create(input.seatNumbers[seatIndex]!, VisitorType.Standard);
                tickets.push(Ticket.create(movieInfo, seat, input.room, input.showtime));
                seatIndex++;
            }

            for (let i = 0; i < input.discountedVisitors; i++) {
                const seat = Seat.create(input.seatNumbers[seatIndex]!, VisitorType.Discounted);
                tickets.push(Ticket.create(movieInfo, seat, input.room, input.showtime));
                seatIndex++;
            }

            const bookingId = BookingId.create(input.bookingId);
            const order = Order.create(bookingId, tickets);

            this._logger.info('Order aggregate created', {
                orderId: order.orderId.value,
                bookingId: order.bookingId.value,
                ticketCount: order.tickets.length,
            });

            // Debug: log the movieIds used in tickets (should be externalMovieId strings)
            try {
                const movieIds = order.tickets.map(t => t.movieInfo.movieId);
                this._logger.info('Order tickets movieIds', { movieIds });
            } catch (_e) {
                // ignore logging errors
            }

            await this._unitOfWork.save(order);

            this._logger.info('Order created successfully', {
                orderId: order.orderId.value,
                bookingId: order.bookingId.value,
                movieId: input.movieId,
                ticketCount: order.tickets.length,
            });

            return order.orderId.value;
        });
    }
}
