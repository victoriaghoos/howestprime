// payment-related business rule violations local to the Payments bounded context.
import { DomainException } from "../../Shared/mod.ts";

export class InvalidCardNumberException extends DomainException {
    constructor(cardNumber: string) {
        super(`Invalid card number: '${cardNumber}'. A card number must contain exactly 12 to 19 digits.`);
        this.name = 'InvalidCardNumberException';
    }
}

export class InvalidCVVException extends DomainException {
    constructor(cvv: string) {
        super(`Invalid CVV: '${cvv}'. A CVV code must contain exactly 3 or 4 digits.`);
        this.name = 'InvalidCVVException';
    }
}

export class InvalidExpiryDateException extends DomainException {
    constructor(expiryDate: string) {
        super(`Invalid expiry date: '${expiryDate}'. It must be in the format MM/YY or MM/YYYY with a valid month (01-12).`);
        this.name = 'InvalidExpiryDateException';
    }
}

export class InvalidExternalIdException extends DomainException {
    constructor(externalId: string) {
        super(`Invalid external ID: '${externalId}'. An external ID must not be empty or whitespace-only.`);
        this.name = 'InvalidExternalIdException';
    }
}

export class InvalidFailureReasonException extends DomainException {
    constructor(reason: string) {
        super(`Invalid failure reason: '${reason}'. A failure reason must not be empty or whitespace-only.`);
        this.name = 'InvalidFailureReasonException';
    }
}

export class InvalidPaymentAmountException extends DomainException {
    constructor(amount: number) {
        super(`Invalid payment amount: '${amount}'. A payment amount must be a finite number and greater than 0.`);
        this.name = 'InvalidPaymentAmountException';
    }
}

export class InvalidPaymentMethodException extends DomainException {
    constructor(method: string) {
        super(`Invalid payment method: '${method}'. Allowed methods are 'Credit Card' or 'Bank Transfer'.`);
        this.name = 'InvalidPaymentMethodException';
    }
}

export class InvalidPaymentStatusException extends DomainException {
    constructor(status: string) {
        super(`Invalid payment status: '${status}'. Allowed statuses are 'pending', 'success', or 'failed'.`);
        this.name = 'InvalidPaymentStatusException';
    }
}

export class InvalidPaymentStatusTransitionException extends DomainException {
    constructor(from: string, to: string) {
        super(`Invalid payment status transition from '${from}' to '${to}'. Allowed transitions are 'pending -> success' and 'pending -> failed'.`);
        this.name = 'InvalidPaymentStatusTransitionException';
    }
}