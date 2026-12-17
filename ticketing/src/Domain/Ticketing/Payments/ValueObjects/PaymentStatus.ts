// state object encapsulating allowed payment transitions and current status.
import { ValueObject } from '../../../Shared/mod.ts'; 
import { 
    InvalidPaymentStatusException, 
    InvalidPaymentStatusTransitionException 
} from '../PaymentExceptions.ts';

export enum PaymentStatusState {
    Pending = 'pending',
    Success = 'success',
    Failed = 'failed'
}

export class PaymentStatus extends ValueObject {
    private readonly _value: PaymentStatusState;

    private constructor(value: PaymentStatusState) {
        super();
        this._value = value;
    }

    static create(value: PaymentStatusState | string): PaymentStatus {
        const status = new PaymentStatus(value as PaymentStatusState);
        status.validate();
        return status;
    }

    protected validate(): void {
        const validStates = Object.values(PaymentStatusState) as string[];
        if (!validStates.includes(this._value)) {
            throw new InvalidPaymentStatusException(this._value);
        }
    }

    /**
     * Bewaakt de toegestane state transitions (pending -> success of pending -> failed).
     * @returns Een nieuw PaymentStatus object met de doel-status.
     */
    transitionTo(targetStatus: PaymentStatus): PaymentStatus {
        // Een betaling mag alleen van 'pending' naar 'success' of 'failed' gaan
        if (
            this._value === PaymentStatusState.Pending && 
            (targetStatus.value === PaymentStatusState.Success || targetStatus.value === PaymentStatusState.Failed)
        ) {
            return targetStatus;
        }

        throw new InvalidPaymentStatusTransitionException(this._value, targetStatus.value);
    }

    get value(): PaymentStatusState {
        return this._value;
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof PaymentStatus)) {
            return false;
        }
        return this._value === other._value;
    }
}