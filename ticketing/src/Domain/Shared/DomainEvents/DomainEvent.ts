import type { EventFQDN } from './EventFQDN.ts';

// typed payload representing a business occurrence inside an aggregate boundary.
export interface DomainEvent {
    get FQDN(): EventFQDN;
    get occurredOn(): Date;
}
