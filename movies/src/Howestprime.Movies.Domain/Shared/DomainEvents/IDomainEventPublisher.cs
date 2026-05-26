namespace Howestprime.Movies.Domain.Shared.DomainEvents;

// Publisher contract for broadcasting domain events to registered listeners.
public interface IDomainEventPublisher
{
    Task Publish(IDomainEvent domainEvent);
    void Register(IDomainEventListener listener);
}
