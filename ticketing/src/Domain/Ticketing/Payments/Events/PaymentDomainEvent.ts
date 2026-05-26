// base type for payment events inside Ticketing bounded context.
import { type DomainEvent, EventFQDN } from '../../../Shared/mod.ts';

export abstract class PaymentDomainEvent implements DomainEvent {
    protected static readonly FQDN_PREFIX = 'howestprime.ticketing.payment';

    abstract get FQDN(): EventFQDN;
    abstract get occurredOn(): Date;
}