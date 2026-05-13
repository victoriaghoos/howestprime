import { DomainException } from "../../Shared/mod.ts";

export class InvalidOrderStatusTransitionException extends DomainException {
    constructor(from: string, to: string) {
        super(`Invalid order status transition from "${from}" to "${to}".`);
        this.name = "InvalidOrderStatusTransitionException";
    }
}

export class InvalidSeatNumberException extends DomainException {
    constructor(seatNumber: number) {
        super(`Seat number must be an integer greater than 0. Received: ${seatNumber}.`);
        this.name = "InvalidSeatNumberException";
    }
}

export class InvalidSeatCountException extends DomainException {
    constructor(expected: number, actual: number) {
        super(`Invalid seat count. Expected ${expected} seats based on visitor counts, but received ${actual} seats.`);
        this.name = "InvalidSeatCountException";
    }
}

export class InvalidRoomException extends DomainException {
    constructor() {
        super("Room cannot be empty or whitespace.");
        this.name = "InvalidRoomException";
    }
}

export class InvalidCustomerException extends DomainException {
    constructor(message: string) {
        super(message);
        this.name = "InvalidCustomerException";
    }
}