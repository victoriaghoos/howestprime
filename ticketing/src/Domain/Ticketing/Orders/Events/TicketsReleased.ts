import { EventFQDN } from '../../../Shared/mod.ts';
import { OrderDomainEvent } from './OrderDomainEvent.ts';

export interface ReleasedTicketData {
    ticketId: string;
    movieId: string;
    room: string;
    seatNumber: number;
    visitorType: string;
    price: number;
    showtime: Date;
}

export interface CustomerData {
    salutation: string;
    firstName: string;
    lastName: string;
    email: string;
}

export class TicketsReleased extends OrderDomainEvent {
    static readonly FQDN = EventFQDN.create(
        `${OrderDomainEvent.FQDN_PREFIX}.TicketsReleased`
    );

    private readonly _orderId: string;
    private readonly _bookingId: string;
    private readonly _customer: CustomerData | undefined;
    private readonly _tickets: ReleasedTicketData[];
    private readonly _occurredOn: Date;

    private constructor(
        orderId: string,
        bookingId: string,
        tickets: ReleasedTicketData[],
        customer?: CustomerData
    ) {
        super();
        this._orderId = orderId;
        this._bookingId = bookingId;
        this._tickets = tickets;
        this._customer = customer;
        this._occurredOn = new Date();
    }

    static create(
        orderId: string,
        bookingId: string,
        tickets: ReleasedTicketData[],
        customer?: CustomerData
    ): TicketsReleased {
        return new TicketsReleased(orderId, bookingId, tickets, customer);
    }

    override get FQDN(): EventFQDN {
        return TicketsReleased.FQDN;
    }

    override get occurredOn(): Date {
        return this._occurredOn;
    }

    get orderId(): string {
        return this._orderId;
    }

    get bookingId(): string {
        return this._bookingId;
    }

    get tickets(): ReleasedTicketData[] {
        return [...this._tickets];
    }

    get customer(): CustomerData | undefined {
        return this._customer;
    }
}
