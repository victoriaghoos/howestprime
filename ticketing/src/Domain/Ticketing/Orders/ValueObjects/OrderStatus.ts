// state VO encapsulating allowed order status transitions.
import { ValueObject } from "../../../Shared/mod.ts";
import { InvalidOrderStatusTransitionException } from "../OrderExceptions.ts";

export enum OrderStatusState {
    Open = 'open',
    Paid = 'paid',
    TicketReleased = 'ticketReleased',
    Cancelled = 'cancelled'
}

export class OrderStatus extends ValueObject {
    private readonly _value: OrderStatusState;

    private constructor(value: OrderStatusState) {
        super();
        this._value = value;
    }

    static create(value: OrderStatusState): OrderStatus {
        return new OrderStatus(value);
    }

    transitionTo(target: OrderStatus): OrderStatus {
        if (!this.isValidTransition(this._value, target.value)) {
            throw new InvalidOrderStatusTransitionException(this._value, target.value);
        }
        return target;
    }

    private isValidTransition(from: OrderStatusState, to: OrderStatusState): boolean {
        // Allowed transitions: open -> paid, open -> cancelled
        if (from === OrderStatusState.Open) {
            return to === OrderStatusState.Paid || to === OrderStatusState.Cancelled;
        }
        // Allowed transitions: paid -> ticketReleased 
        if (from === OrderStatusState.Paid) {
            return to === OrderStatusState.TicketReleased;
        }
        // Vanuit ticketReleased of cancelled zijn geen overgangen meer mogelijk
        return false;
    }

    get value(): OrderStatusState {
        return this._value;
    }

    isOpen(): boolean { return this._value === OrderStatusState.Open; }
    isPaid(): boolean { return this._value === OrderStatusState.Paid; }
    isCancelled(): boolean { return this._value === OrderStatusState.Cancelled; }
    isTicketReleased(): boolean { return this._value === OrderStatusState.TicketReleased; }

    equals(other: ValueObject): boolean {
        if (!(other instanceof OrderStatus)) {
            return false;
        }
        return this._value === other._value;
    }
}