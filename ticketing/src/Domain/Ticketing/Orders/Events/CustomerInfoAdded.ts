import { DomainEvent, EventFQDN } from '@/Domain/Shared/mod.ts';

export class CustomerInfoAdded implements DomainEvent {
    static readonly FQDN = EventFQDN.create('Howestprime.Ticketing.Order.CustomerInfoAdded');
    
    private readonly _orderId: string;
    private readonly _occurredOn: Date;

    private constructor(orderId: string) {
        this._orderId = orderId;
        this._occurredOn = new Date();
    }

    static create(orderId: string): CustomerInfoAdded {
        return new CustomerInfoAdded(orderId);
    }

    get FQDN(): EventFQDN {
        return CustomerInfoAdded.FQDN;
    }

    get occurredOn(): Date {
        return this._occurredOn;
    }

    get orderId(): string {
        return this._orderId;
    }
}