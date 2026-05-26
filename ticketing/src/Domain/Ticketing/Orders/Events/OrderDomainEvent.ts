// base type for order-related domain events inside Ticketing bounded context.
import { type DomainEvent, EventFQDN } from '../../../Shared/mod.ts';

export abstract class OrderDomainEvent implements DomainEvent {
    protected static readonly FQDN_PREFIX = 'howestprime.ticketing.order';

    abstract get FQDN(): EventFQDN;
    abstract get occurredOn(): Date;
}