// Implements the DocumentMapper port to map between Order domain objects and MongoDB documents.
import type { Document } from '@mongodb';

import {
	MovieDuration,
	MovieTitle,
	Genre,
	PosterUrl,
	AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import {
	BookingId,
	Customer,
	CustomerEmail,
	CustomerFirstName,
	CustomerLastName,
	CustomerSalutation,
	MovieInfo,
	Order,
	OrderId,
	OrderStatus,
	OrderStatusState,
	Seat,
	Ticket,
	TicketId,
	VisitorType,
} from '@/Domain/Ticketing/Orders/mod.ts';
import { Money } from '@/Domain/Shared/mod.ts';
import type { DocumentMapper } from '@/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

interface CustomerSnapshot {
	salutation: string;
	firstname: string;
	lastname: string;
	email: string;
}

interface MovieInfoSnapshot {
	movieId: string;
	title: string;
	duration: number;
	genres: string[];
	posterUrl: string;
	ageRating: number;
	price: number;
}

interface TicketSnapshot {
	ticketId: string;
	movieInfo: MovieInfoSnapshot;
	seatNumber: number;
	visitorType: 'standard' | 'discounted';
	room: string;
	showtime: string;
	price: number;
}

interface OrderDocumentShape {
	_id?: string;
	id?: string;
	bookingId: string;
	status: OrderStatusState;
	agreeToTerms: boolean;
	customer?: CustomerSnapshot;
	tickets: TicketSnapshot[];
	price: number;
}

export class OrderDocumentMapper implements DocumentMapper<Order> {
	toDocument(order: Order): Document {
		const customer = order.customer
			? {
				salutation: order.customer.salutation.value,
				firstname: order.customer.firstname.value,
				lastname: order.customer.lastname.value,
				email: order.customer.email.value,
			}
			: undefined;

		return {
			_id: order.id.value,
			bookingId: order.bookingId.value,
			status: order.status.value,
			agreeToTerms: order.agreeToTerms,
			customer,
			tickets: order.tickets.map((ticket) => ({
				ticketId: ticket.ticketId.value,
				movieInfo: {
					movieId: ticket.movieInfo.movieId,
					title: ticket.movieInfo.title.value,
					duration: ticket.movieInfo.duration.value,
					genres: ticket.movieInfo.genres.map((genre) => genre.value),
					posterUrl: ticket.movieInfo.posterUrl.value,
					ageRating: ticket.movieInfo.ageRating.value,
					price: ticket.movieInfo.price.value,
				},
				seatNumber: ticket.seat.seatNumber,
				visitorType: ticket.seat.visitorType,
				room: ticket.room,
				showtime: ticket.showtime.toISOString(),
				price: ticket.price.value,
			})),
			price: order.price.value,
		};
	}

	reconstitute(document: Document): Order {
		const snapshot = document as unknown as OrderDocumentShape;

		const order = Object.create(Order.prototype) as {
			_id: OrderId;
			_bookingId: BookingId;
			_status: OrderStatus;
			_customer?: Customer;
			_agreeToTerms: boolean;
			_tickets: Ticket[];
			_price: Money;
			_domainEvents: unknown[];
		};

		order._id = OrderId.create((snapshot._id ?? snapshot.id) as string);
		order._bookingId = BookingId.create(snapshot.bookingId);
		order._status = OrderStatus.create(snapshot.status);
		order._agreeToTerms = snapshot.agreeToTerms;
		order._customer = snapshot.customer ? this.reconstituteCustomer(snapshot.customer) : undefined;
		order._tickets = snapshot.tickets.map((ticket) => this.reconstituteTicket(ticket));
		order._price = Money.create(snapshot.price);
		order._domainEvents = [];

		return order as unknown as Order;
	}

	private reconstituteCustomer(snapshot: CustomerSnapshot): Customer {
		const customer = Object.create(Customer.prototype) as {
			_salutation: CustomerSalutation;
			_firstname: CustomerFirstName;
			_lastname: CustomerLastName;
			_email: CustomerEmail;
		};

		customer._salutation = CustomerSalutation.create(snapshot.salutation);
		customer._firstname = CustomerFirstName.create(snapshot.firstname);
		customer._lastname = CustomerLastName.create(snapshot.lastname);
		customer._email = CustomerEmail.create(snapshot.email);

		return customer as unknown as Customer;
	}

	private reconstituteTicket(snapshot: TicketSnapshot): Ticket {
		const ticket = Object.create(Ticket.prototype) as {
			_id: TicketId;
			_movieInfo: MovieInfo;
			_seat: Seat;
			_room: string;
			_showtime: Date;
			_price: Money;
		};

		ticket._id = TicketId.create(snapshot.ticketId);

		const movieInfo = Object.create(MovieInfo.prototype) as {
			_movieId: string;
			_title: MovieTitle;
			_duration: MovieDuration;
			_genres: Genre[];
			_posterUrl: PosterUrl;
			_ageRating: AgeRating;
			_price: Money;
		};

		movieInfo._movieId = snapshot.movieInfo.movieId;
		movieInfo._title = MovieTitle.create(snapshot.movieInfo.title);
		movieInfo._duration = this.reconstituteStoredDuration(snapshot.movieInfo.duration);
		movieInfo._genres = snapshot.movieInfo.genres.map((g) => Genre.create(g));
		movieInfo._posterUrl = PosterUrl.create(snapshot.movieInfo.posterUrl);
		movieInfo._ageRating = AgeRating.create(snapshot.movieInfo.ageRating);
		movieInfo._price = Money.create(snapshot.movieInfo.price);

		ticket._movieInfo = movieInfo as unknown as MovieInfo;

		ticket._seat = Seat.create(snapshot.seatNumber, snapshot.visitorType as VisitorType);
		ticket._room = snapshot.room;
		ticket._showtime = new Date(snapshot.showtime);
		ticket._price = Money.create(snapshot.price);

		return ticket as unknown as Ticket;
	}

	private reconstituteStoredDuration(duration: number): MovieDuration {
		const movieDuration = Object.create(MovieDuration.prototype) as {
			_value: number;
		};

		movieDuration._value = duration;

		return movieDuration as unknown as MovieDuration;
	}
}