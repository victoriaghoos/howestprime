import { assertEquals, assertExists } from '@std/assert';
import { TicketsReleased } from '@/Domain/Ticketing/Orders/Events/TicketsReleased.ts';
import type { ReleasedTicketData } from '@/Domain/Ticketing/Orders/Events/TicketsReleased.ts';

Deno.test('TicketsReleased - create with customer - getters return expected values and tickets are copied', () => {
    const tickets = [
        {
            ticketId: 't1',
            movieId: 'm1',
            room: 'Room A',
            seatNumber: 12,
            visitorType: 'Standard',
            price: 10,
            showtime: new Date('2024-06-01T19:00:00Z'),
        },
    ];

    const customer = {
        salutation: 'Mr',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
    };

    const event = TicketsReleased.create('order-123', tickets, customer);

    assertEquals(event.orderId, 'order-123');
    assertEquals(event.customer, customer);
    assertEquals(event.tickets.length, 1);

    // tickets getter should return a copy
    const returned = event.tickets;
    returned.push({
        ticketId: 't2',
        movieId: 'm2',
        room: 'Room B',
        seatNumber: 14,
        visitorType: 'Discounted',
        price: 8,
        showtime: new Date('2024-06-01T21:00:00Z'),
    });

    // original event.tickets must remain unchanged
    assertEquals(event.tickets.length, 1);

    // FQDN and occurredOn
    assertExists(event.FQDN);
    assertExists(event.occurredOn);
    assertEquals(event.FQDN, TicketsReleased.FQDN);
});

Deno.test('TicketsReleased - create without customer - customer is undefined', () => {
    const tickets: ReleasedTicketData[] = [];
    const event = TicketsReleased.create('order-999', tickets);

    assertEquals(event.orderId, 'order-999');
    assertEquals(event.tickets.length, 0);
    assertEquals(event.customer, undefined);
    assertExists(event.occurredOn);
    assertEquals(event.FQDN, TicketsReleased.FQDN);
});
