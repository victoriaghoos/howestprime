// aggregate handling payment lifecycle, state transitions and raising payment domain events.
import { AggregateRoot, UUIDEntityId } from '../../Shared/mod.ts';
import {
    ExternalId,
    PaymentMethod,
    CardNumber,
    ExpiryDate,
    CVV,
    PaymentAmount,
    PaymentStatus,
    PaymentStatusState,
    FailureReason,
    PaymentSucceeded,
    PaymentFailed,
} from './mod.ts';
import type { OrderId, BookingId } from '../Orders/mod.ts';

export class PaymentId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(value?: string): PaymentId {
        return new PaymentId(value);
    }
}

export class Payment extends AggregateRoot<PaymentId> {
    private readonly _orderId: OrderId;
    private readonly _bookingId: BookingId;
    private readonly _externalId: ExternalId;
    private readonly _method: PaymentMethod;
    private readonly _cardNumber: CardNumber;
    private readonly _expiryDate: ExpiryDate;
    private readonly _cvv: CVV;
    private readonly _amount: PaymentAmount;
    private _status: PaymentStatus;

    private constructor(
        id: PaymentId,
        orderId: OrderId,
        bookingId: BookingId,
        externalId: ExternalId,
        method: PaymentMethod,
        cardNumber: CardNumber,
        expiryDate: ExpiryDate,
        cvv: CVV,
        amount: PaymentAmount,
        status: PaymentStatus
    ) {
        super(id);
        this._orderId = orderId;
        this._bookingId = bookingId;
        this._externalId = externalId;
        this._method = method;
        this._cardNumber = cardNumber;
        this._expiryDate = expiryDate;
        this._cvv = cvv;
        this._amount = amount;
        this._status = status;

        this.validateState();
    }

    static create(
        orderId: OrderId,
        bookingId: BookingId,
        externalId: ExternalId,
        method: PaymentMethod,
        cardNumber: CardNumber,
        expiryDate: ExpiryDate,
        cvv: CVV,
        amount: PaymentAmount
    ): Payment {
        return new Payment(
            PaymentId.create(),
            orderId,
            bookingId,
            externalId,
            method,
            cardNumber,
            expiryDate,
            cvv,
            amount,
            PaymentStatus.create(PaymentStatusState.Pending)
        );
    }

    markAsSucceeded(): void {
        const targetStatus = PaymentStatus.create(PaymentStatusState.Success);
        
        this._status = this._status.transitionTo(targetStatus);

        this.raise(
            PaymentSucceeded.create(
                this.id.value,
                this._orderId.value,
                this._bookingId.value
            )
        );
    }

    markAsFailed(reason: FailureReason): void {
        const targetStatus = PaymentStatus.create(PaymentStatusState.Failed);
        
        this._status = this._status.transitionTo(targetStatus);

        this.raise(
            PaymentFailed.create(
                this.id.value,
                this._orderId.value,
                this._bookingId.value,
                reason.value
            )
        );
    }

    get paymentId(): PaymentId { return this._id as PaymentId; }
    get orderId(): OrderId { return this._orderId; }
    get bookingId(): BookingId { return this._bookingId; }
    get externalId(): ExternalId { return this._externalId; }
    get method(): PaymentMethod { return this._method; }
    get cardNumber(): CardNumber { return this._cardNumber; }
    get expiryDate(): ExpiryDate { return this._expiryDate; }
    get cvv(): CVV { return this._cvv; }
    get amount(): PaymentAmount { return this._amount; }
    get status(): PaymentStatus { return this._status; }

    protected validateState(): void {
    }
}