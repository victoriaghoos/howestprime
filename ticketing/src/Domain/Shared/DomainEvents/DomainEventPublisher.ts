import { DomainEvent } from './DomainEvent.ts';
import { DomainEventListener } from './DomainEventListener.ts';

// runtime dispatch mechanism for domain events raised by aggregates.
export interface DomainEventPublisher {
    publish<Event extends DomainEvent>(event: Event): Promise<void>;
    registerListener(eventListener: DomainEventListener): void;
}
