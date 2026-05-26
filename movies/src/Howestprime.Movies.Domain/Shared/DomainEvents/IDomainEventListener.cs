namespace Howestprime.Movies.Domain.Shared.DomainEvents;

// Handler interface for reacting to published domain events.
public interface IDomainEventListener
{
    Task Listen(IDomainEvent domainEvent);
}
