// order-related business rule violations local to the Orders bounded context.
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

export class OrderMustHaveAtLeastOneTicketException extends DomainException {
    constructor() {
        super("An order must have at least one ticket.");
        this.name = "OrderMustHaveAtLeastOneTicketException";
    }
}

export class CannotAddCustomerWhenNotOpenException extends DomainException {
    constructor() {
        super("Customer information can only be added when the order is open.");
        this.name = "CannotAddCustomerWhenNotOpenException";
    }
}

export class CustomerMustAgreeToTermsException extends DomainException {
    constructor() {
        super("Customer must agree to the terms and conditions.");
        this.name = "CustomerMustAgreeToTermsException";
    }
}

export class OrderNotOpenException extends DomainException {
    constructor() {
        super("Only open orders can be marked as paid.");
        this.name = "OrderNotOpenException";
    }
}

export class CannotPayWithoutCustomerException extends DomainException {
    constructor() {
        super("Cannot pay an order without accepted terms and customer info.");
        this.name = "CannotPayWithoutCustomerException";
    }
}

export class TicketsNotPaidException extends DomainException {
    constructor() {
        super("Tickets can only be released when the order is paid.");
        this.name = "TicketsNotPaidException";
    }
}

export class CannotCancelUnlessOpenException extends DomainException {
    constructor() {
        super("Only open orders can be cancelled.");
        this.name = "CannotCancelUnlessOpenException";
    }
}

export class OrderNotFoundException extends DomainException {
    constructor(bookingIdOrOrderId: string) {
        super(`Order with ID "${bookingIdOrOrderId}" not found.`);
        this.name = "OrderNotFoundException";
    }
}