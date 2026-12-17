// entity within Order aggregate representing a reserved seat for a showtime.
import { Entity, UUIDEntityId } from "../../Shared/mod.ts";
import type { Money } from "../../Shared/ValueObjects/Money.ts";
import type { MovieInfo } from "./ValueObjects/MovieInfo.ts";
import type { Seat } from "./ValueObjects/Seat.ts";
import { InvalidRoomException } from "./OrderExceptions.ts"; 

export class TicketId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(value?: string): TicketId {
        return new TicketId(value);
    }
}

export class Ticket extends Entity<TicketId> {
    private readonly _movieInfo: MovieInfo;
    private readonly _seat: Seat;
    private readonly _room: string;
    private readonly _price: Money;
    private readonly _showtime: Date;

    private constructor(
        id: TicketId,
        movieInfo: MovieInfo,
        seat: Seat,
        room: string,
        showtime: Date,
        price: Money
    ) {
        super(id);
        this._movieInfo = movieInfo;
        this._seat = seat;
        this._room = room;
        this._showtime = showtime;
        this._price = price;
    }

    static create(
        movieInfo: MovieInfo,
        seat: Seat,
        room: string,
        showtime: Date
    ): Ticket {
        const price = seat.isDiscounted()
            ? movieInfo.price.multiply(0.9)
            : movieInfo.price;

        const ticket = new Ticket(
            TicketId.create(),
            movieInfo,
            seat,
            room,
            showtime,
            price
        );

        ticket.validateState();
        return ticket;
    }

    get ticketId(): TicketId {
        return this._id as TicketId;
    }

    get movieInfo(): MovieInfo {
        return this._movieInfo;
    }

    get seat(): Seat {
        return this._seat;
    }

    get room(): string {
        return this._room;
    }

    get price(): Money {
        return this._price;
    }

    get showtime(): Date {
        return this._showtime;
    }

    protected validateState(): void {
        if (!this._room || this._room.trim() === '') {
            throw new InvalidRoomException(); 
        }
    }
}