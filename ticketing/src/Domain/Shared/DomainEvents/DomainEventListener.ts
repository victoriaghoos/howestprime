import { DomainEvent } from './DomainEvent.ts';

// subscriber interface for handling domain events within the domain layer or adapters.
export interface DomainEventListener {
    listen<Event extends DomainEvent>(event: Event): void;
    subscribe(FQDN: string, handler: string): void;
    unsubscribe(FQDN: string, handler: string): void;
}
