// aggregate root managing tickets, customer info, payment flow and domain invariants.
import { AggregateRoot, UUIDEntityId } from '../../Shared/mod.ts';
import { Money } from '../../Shared/ValueObjects/Money.ts';
import type { BookingId } from './ValueObjects/BookingId.ts';
import type { Customer } from './ValueObjects/Customer.ts';
import { OrderStatus, OrderStatusState } from './ValueObjects/OrderStatus.ts';
import type { Ticket } from './Ticket.ts';
import { CustomerInfoAdded } from './Events/CustomerInfoAdded.ts';
import { OrderPaid } from './Events/OrderPaid.ts';
import { TicketsReleased, type ReleasedTicketData, type CustomerData } from './Events/TicketsReleased.ts';
import {
    OrderMustHaveAtLeastOneTicketException,
    CannotAddCustomerWhenNotOpenException,
    CustomerMustAgreeToTermsException,
    OrderNotOpenException,
    CannotPayWithoutCustomerException,
    TicketsNotPaidException,
    CannotCancelUnlessOpenException,
} from './OrderExceptions.ts';

export class OrderId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(value?: string): OrderId {
        return new OrderId(value);
    }
}

export class Order extends AggregateRoot<OrderId> {
    private readonly _bookingId: BookingId;
    private _status: OrderStatus;
    private _customer?: Customer;
    private _agreeToTerms: boolean;
    private readonly _tickets: Ticket[];
    private readonly _price: Money;

    private constructor(
        id: OrderId,
        bookingId: BookingId,
        status: OrderStatus,
        agreeToTerms: boolean,
        tickets: Ticket[],
        price: Money,
        customer?: Customer
    ) {
        super(id);
        this._bookingId = bookingId;
        this._status = status;
        this._agreeToTerms = agreeToTerms;
        this._tickets = tickets;
        this._price = price;
        this._customer = customer;
    }

    /**
     * nieuwe open Order aan te maken vanuit de BookingOpened event
     */
    static create(bookingId: BookingId, tickets: Ticket[]): Order {
        // A newly created order must have at least one ticket
        if (!tickets || tickets.length === 0) {
            throw new OrderMustHaveAtLeastOneTicketException();
        }

        // The order price is derived from the sum of the ticket prices
        const totalPriceValue = tickets.reduce((sum, ticket) => sum + ticket.price.value, 0);
        const totalPrice = Money.create(totalPriceValue);

        const order = new Order(
            OrderId.create(),
            bookingId,
            OrderStatus.create(OrderStatusState.Open), 
            false, 
            tickets,
            totalPrice
        );

        return order;
    }

    get orderId(): OrderId { return this._id as OrderId; }
    get bookingId(): BookingId { return this._bookingId; }
    get status(): OrderStatus { return this._status; }
    get customer(): Customer | undefined { return this._customer; }
    get agreeToTerms(): boolean { return this._agreeToTerms; }
    get tickets(): Ticket[] { return [...this._tickets]; } 
    get price(): Money { return this._price; }

    /**
     * FR03: Voeg klantgegevens toe en accepteer voorwaarden.
     */
    addCustomer(customer: Customer, agreeToTerms: boolean): void {
        if (!this._status.isOpen()) {
            throw new CannotAddCustomerWhenNotOpenException();
        }
        if (!agreeToTerms) {
            throw new CustomerMustAgreeToTermsException();
        }
        
        this._customer = customer;
        this._agreeToTerms = agreeToTerms; 

        this.raise(CustomerInfoAdded.create(this.id.value)); 
    }

    /**
     * FR06: Markeer order als betaald.
     */
    markAsPaid(): void {
        if (!this._status.isOpen()) {
            throw new OrderNotOpenException();
        }
        if (!this._agreeToTerms || !this._customer) {
            throw new CannotPayWithoutCustomerException();
        }

        this._status = this._status.transitionTo(OrderStatus.create(OrderStatusState.Paid));
        
        this.raise(OrderPaid.create(this.id.value, this._bookingId.value));
    }

    /**
     * FR07: Geef de tickets vrij na betaling.
     */
    releaseTickets(): void {
        if (!this._status.isPaid()) {
            throw new TicketsNotPaidException();
        }

        this._status = this._status.transitionTo(OrderStatus.create(OrderStatusState.TicketReleased));
        
        const releasedTickets: ReleasedTicketData[] = this._tickets.map(ticket => ({
            ticketId: ticket.id.value,                
            movieId: ticket.movieInfo.movieId,        
            room: ticket.room,
            seatNumber: ticket.seat.seatNumber,         
            visitorType: ticket.seat.visitorType,
            price: ticket.price.value,                 
            showtime: ticket.showtime,
        }));

        let customerData: CustomerData | undefined;
        if (this._customer) {
            customerData = {
                salutation: this._customer.salutation.value,
                firstName: this._customer.firstname.value,
                lastName: this._customer.lastname.value,
                email: this._customer.email.value,
            };
        }

        this.raise(TicketsReleased.create(this.id.value, releasedTickets, customerData));
    }

    /**
     * Cancel the order while it is still open.
     */
    cancel(): void {
        if (!this._status.isOpen()) {
            throw new CannotCancelUnlessOpenException();
        }

        this._status = this._status.transitionTo(OrderStatus.create(OrderStatusState.Cancelled));
    }
}