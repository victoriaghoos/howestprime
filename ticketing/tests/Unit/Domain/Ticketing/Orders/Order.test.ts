import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { Order } from '@/Domain/Ticketing/Orders/Order.ts';
import {
    Ticket,
    MovieInfo,
    Seat,
    VisitorType,
    BookingId,
    Customer,
    CustomerSalutation,
    CustomerFirstName,
    CustomerLastName,
    CustomerEmail,
} from '@/Domain/Ticketing/Orders/mod.ts';
import {
    MovieTitle,
    MovieDuration,
    Genre,
    PosterUrl,
    AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import { Money } from '@/Domain/Shared/ValueObjects/Money.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';

function createTestOrder() {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Helper Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster-helper.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(10);

    const movieInfo = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
    const seat = Seat.create(1, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room Helper', new Date('2024-06-15T19:00:00Z'));

    return Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), [ticket]);
}

Deno.test('Order - create with single standard ticket - sets price and open status', () => {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(10);

    const movieInfo = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);

    const seat = Seat.create(1, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room 1', new Date());

    const order = Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), [ticket]);

    assertExists(order);
    assertEquals(order.tickets.length, 1);
    assertEquals(order.price.value, ticket.price.value);
    assertEquals(order.status.isOpen(), true);
});

Deno.test('Order - create with standard and discounted tickets - price sums correctly', () => {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test Movie 2');
    const duration = MovieDuration.create(90);
    const genres = [Genre.create('Comedy')];
    const poster = PosterUrl.create('https://example.com/poster2.jpg');
    const ageRating = AgeRating.create(6);
    const price = Money.create(20);

    const movieInfo = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);

    const seat1 = Seat.create(1, VisitorType.Standard);
    const seat2 = Seat.create(2, VisitorType.Discounted);
    const ticket1 = Ticket.create(movieInfo, seat1, 'Room A', new Date());
    const ticket2 = Ticket.create(movieInfo, seat2, 'Room A', new Date());

    const order = Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), [ticket1, ticket2]);

    const expected = ticket1.price.value + ticket2.price.value;
    assertEquals(order.price.value, expected);
});

Deno.test('Order - create with no tickets throws DomainException', () => {
    assertThrows(() => Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), []), DomainException);
});

Deno.test('Order - getters return booking, customer state and copied tickets', () => {
    const order = createTestOrder();

    assertExists(order.orderId);
    assertExists(order.bookingId);
    assertEquals(order.customer, undefined);
    assertEquals(order.agreeToTerms, false);

    const tickets = order.tickets;
    assertEquals(tickets.length, 1);
    assertExists(tickets[0]);
    assertEquals(tickets[0].room, 'Room Helper');

    tickets.pop();
    assertEquals(order.tickets.length, 1);
});

Deno.test('Order - addCustomer without agreeing to terms throws DomainException', () => {
    const order = createTestOrder();

    const customer = Customer.create(
        CustomerSalutation.create('Mr.'),
        CustomerFirstName.create('John'),
        CustomerLastName.create('Doe'),
        CustomerEmail.create('john.doe@example.com'),
    );

    assertThrows(
        () => order.addCustomer(customer, false),
        DomainException,
    );
});

Deno.test('Order - addCustomer on non-open order throws DomainException', () => {
    const order = createTestOrder();

    const customer = Customer.create(
        CustomerSalutation.create('Mr.'),
        CustomerFirstName.create('John'),
        CustomerLastName.create('Doe'),
        CustomerEmail.create('john.doe@example.com'),
    );

    order.addCustomer(customer, true);
    order.markAsPaid();

    assertThrows(
        () => order.addCustomer(customer, true),
        DomainException,
    );
});

Deno.test('Order - markAsPaid without customer throws DomainException', () => {
    const order = createTestOrder();

    assertThrows(() => order.markAsPaid(), DomainException);
});

Deno.test('Order - releaseTickets before payment throws DomainException', () => {
    const order = createTestOrder();

    assertThrows(() => order.releaseTickets(), DomainException);
});

Deno.test('Order - cancel while open changes status to cancelled', () => {
    const order = createTestOrder();

    order.cancel();

    assertEquals(order.status.isCancelled(), true);
});

Deno.test('Order - markAsPaid on non-open order throws DomainException', () => {
    const order = createTestOrder();

    order.cancel();

    assertThrows(() => order.markAsPaid(), DomainException);
});

Deno.test('Order - addCustomer, markAsPaid and releaseTickets lifecycle', () => {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Lifecycle Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Thriller')];
    const poster = PosterUrl.create('https://example.com/poster3.jpg');
    const ageRating = AgeRating.create(16);
    const price = Money.create(15);

    const movieInfo = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
    const seat = Seat.create(1, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room X', new Date());

    const order = Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), [ticket]);

    // markAsPaid without customer should throw
    assertThrows(() => order.markAsPaid(), DomainException);

    const customer = Customer.create(
        CustomerSalutation.create('Mr.'),
        CustomerFirstName.create('John'),
        CustomerLastName.create('Doe'),
        CustomerEmail.create('john.doe@example.com'),
    );

    // must agree to terms when adding customer
    order.addCustomer(customer, true);
    assertExists(order.customer);
    assertEquals(order.agreeToTerms, true);

    // now marking as paid should work
    order.markAsPaid();
    assertEquals(order.status.isPaid(), true);

    // releasing tickets requires paid status
    order.releaseTickets();
    assertEquals(order.status.isTicketReleased(), true);

    // cancelling a non-open order should throw
    assertThrows(() => order.cancel(), DomainException);
});
