import { assertEquals, assertExists, assertThrows } from '@std/assert';
import {
    Ticket,
    TicketId,
    MovieInfo,
    Seat,
    VisitorType,
} from '@/Domain/Ticketing/Orders/mod.ts';
import {
    MovieTitle,
    MovieDuration,
    Genre,
    PosterUrl,
    AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import { Money } from '@/Domain/Shared/ValueObjects/Money.ts';
import { InvalidRoomException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

// ============================================
// Helper Functions
// ============================================

function createTestMovieInfo(basePrice: number = 15): MovieInfo {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(basePrice);

    return MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
}

// ============================================
// Creation Tests
// ============================================

Deno.test('Ticket - create with valid parameters and standard visitor - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(20);
    const seat = Seat.create(1, VisitorType.Standard);
    const room = 'Room A';
    const showtime = new Date('2024-06-15T19:00:00Z');

    // Act
    const ticket = Ticket.create(movieInfo, seat, room, showtime);

    // Assert
    assertExists(ticket);
    assertExists(ticket.ticketId);
    assertEquals(ticket.room, room);
    assertEquals(ticket.showtime, showtime);
});

Deno.test('Ticket - create with valid parameters and discounted visitor - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(20);
    const seat = Seat.create(2, VisitorType.Discounted);
    const room = 'Room B';
    const showtime = new Date('2024-06-16T20:00:00Z');

    // Act
    const ticket = Ticket.create(movieInfo, seat, room, showtime);

    // Assert
    assertExists(ticket);
    assertExists(ticket.ticketId);
    assertEquals(ticket.room, room);
    assertEquals(ticket.showtime, showtime);
});

Deno.test('Ticket - create with empty room - throws InvalidRoomException', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(3, VisitorType.Standard);
    const emptyRoom = '';
    const showtime = new Date('2024-06-17T18:00:00Z');

    // Act & Assert
    assertThrows(
        () => Ticket.create(movieInfo, seat, emptyRoom, showtime),
        InvalidRoomException,
    );
});

Deno.test('Ticket - create with whitespace-only room - throws InvalidRoomException', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(4, VisitorType.Standard);
    const whitespaceRoom = '   ';
    const showtime = new Date('2024-06-18T19:30:00Z');

    // Act & Assert
    assertThrows(
        () => Ticket.create(movieInfo, seat, whitespaceRoom, showtime),
        InvalidRoomException,
    );
});

// ============================================
// Property Tests
// ============================================

Deno.test('Ticket - ticketId getter - returns valid TicketId instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(5, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room C', new Date());

    // Act
    const ticketId = ticket.ticketId;

    // Assert
    assertExists(ticketId);
    assertEquals(ticketId instanceof TicketId, true);
});

Deno.test('Ticket - movieInfo getter - returns provided movieInfo', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(20);
    const seat = Seat.create(6, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room D', new Date());

    // Act
    const retrievedMovieInfo = ticket.movieInfo;

    // Assert
    assertEquals(retrievedMovieInfo, movieInfo);
});

Deno.test('Ticket - seat getter - returns provided seat', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(7, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room E', new Date());

    // Act
    const retrievedSeat = ticket.seat;

    // Assert
    assertEquals(retrievedSeat, seat);
});

Deno.test('Ticket - room getter - returns provided room', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(8, VisitorType.Standard);
    const room = 'Room F';
    const ticket = Ticket.create(movieInfo, seat, room, new Date());

    // Act
    const retrievedRoom = ticket.room;

    // Assert
    assertEquals(retrievedRoom, room);
});

Deno.test('Ticket - showtime getter - returns provided showtime', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(9, VisitorType.Standard);
    const showtime = new Date('2024-06-19T20:00:00Z');
    const ticket = Ticket.create(movieInfo, seat, 'Room G', showtime);

    // Act
    const retrievedShowtime = ticket.showtime;

    // Assert
    assertEquals(retrievedShowtime, showtime);
});

// ============================================
// Price Calculation Tests
// ============================================

Deno.test('Ticket - create with standard visitor - price equals movie price', () => {
    // Arrange
    const basePrice = 25;
    const movieInfo = createTestMovieInfo(basePrice);
    const seat = Seat.create(10, VisitorType.Standard);

    // Act
    const ticket = Ticket.create(movieInfo, seat, 'Room H', new Date());

    // Assert
    assertEquals(ticket.price.value, basePrice);
});

Deno.test('Ticket - create with discounted visitor - price is 90% of movie price', () => {
    // Arrange
    const basePrice = 50;
    const movieInfo = createTestMovieInfo(basePrice);
    const seat = Seat.create(11, VisitorType.Discounted);

    // Act
    const ticket = Ticket.create(movieInfo, seat, 'Room I', new Date());

    // Assert
    const expectedPrice = basePrice * 0.9;
    assertEquals(ticket.price.value, expectedPrice);
});

Deno.test('Ticket - create with discounted visitor - price with decimal calculation', () => {
    // Arrange
    const basePrice = 33;
    const movieInfo = createTestMovieInfo(basePrice);
    const seat = Seat.create(12, VisitorType.Discounted);

    // Act
    const ticket = Ticket.create(movieInfo, seat, 'Room J', new Date());

    // Assert
    const expectedPrice = 33 * 0.9; // 29.7
    assertEquals(ticket.price.value, expectedPrice);
});

Deno.test('Ticket - price getter - returns calculated Money object', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(40);
    const seat = Seat.create(13, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room K', new Date());

    // Act
    const price = ticket.price;

    // Assert
    assertExists(price);
    assertEquals(price.value, 40);
});

// ============================================
// Edge Case Tests
// ============================================

Deno.test('Ticket - create with high seat number - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(999, VisitorType.Standard);
    const room = 'Room L';

    // Act
    const ticket = Ticket.create(movieInfo, seat, room, new Date());

    // Assert
    assertExists(ticket);
    assertEquals(ticket.seat.seatNumber, 999);
});

Deno.test('Ticket - create with different room formats - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(14, VisitorType.Standard);

    // Act & Assert
    const roomFormats = ['Room 1', 'Theater A', 'VIP Suite', 'A1'];
    roomFormats.forEach((room) => {
        const ticket = Ticket.create(movieInfo, seat, room, new Date());
        assertExists(ticket);
        assertEquals(ticket.room, room);
    });
});

Deno.test('Ticket - create with past showtime - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(15, VisitorType.Standard);
    const pastShowtime = new Date('2020-01-01T12:00:00Z');

    // Act
    const ticket = Ticket.create(movieInfo, seat, 'Room M', pastShowtime);

    // Assert
    assertExists(ticket);
    assertEquals(ticket.showtime, pastShowtime);
});

Deno.test('Ticket - create with future showtime - returns instance', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(15);
    const seat = Seat.create(16, VisitorType.Standard);
    const futureShowtime = new Date('2030-12-31T23:59:00Z');

    // Act
    const ticket = Ticket.create(movieInfo, seat, 'Room N', futureShowtime);

    // Assert
    assertExists(ticket);
    assertEquals(ticket.showtime, futureShowtime);
});

// ============================================
// Multiple Tickets Tests
// ============================================

Deno.test('Ticket - create multiple tickets with same movieInfo - each has unique ticketId', () => {
    // Arrange
    const movieInfo = createTestMovieInfo(20);
    const seat1 = Seat.create(17, VisitorType.Standard);
    const seat2 = Seat.create(18, VisitorType.Standard);

    // Act
    const ticket1 = Ticket.create(movieInfo, seat1, 'Room O', new Date());
    const ticket2 = Ticket.create(movieInfo, seat2, 'Room O', new Date());

    // Assert
    assertExists(ticket1.ticketId);
    assertExists(ticket2.ticketId);
    assertEquals(ticket1.ticketId.value !== ticket2.ticketId.value, true);
});

Deno.test('Ticket - create with various base prices - discounts apply correctly', () => {
    // Arrange
    const prices = [10, 15, 25, 50, 100];
    const seat = Seat.create(19, VisitorType.Discounted);

    // Act & Assert
    prices.forEach((basePrice) => {
        const movieInfo = createTestMovieInfo(basePrice);
        const ticket = Ticket.create(movieInfo, seat, 'Room P', new Date());
        const expectedDiscountedPrice = basePrice * 0.9;
        assertEquals(ticket.price.value, expectedDiscountedPrice);
    });
});
