// event raised when customer info is attached to an order.
import { EventFQDN } from '@/Domain/Shared/mod.ts';
import { OrderDomainEvent } from './OrderDomainEvent.ts';

export class CustomerInfoAdded extends OrderDomainEvent {
    static readonly FQDN = EventFQDN.create(
        `${OrderDomainEvent.FQDN_PREFIX}.CustomerInfoAdded`
    );
    
    private readonly _orderId: string;
    private readonly _occurredOn: Date;

    private constructor(orderId: string) {
        super();
        this._orderId = orderId;
        this._occurredOn = new Date();
    }

    static create(orderId: string): CustomerInfoAdded {
        return new CustomerInfoAdded(orderId);
    }

    override get FQDN(): EventFQDN {
        return CustomerInfoAdded.FQDN;
    }

    override get occurredOn(): Date {
        return this._occurredOn;
    }

    get orderId(): string {
        return this._orderId;
    }
}