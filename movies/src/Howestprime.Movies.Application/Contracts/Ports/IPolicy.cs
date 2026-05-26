using Howestprime.Movies.Domain.Shared.DomainEvents;

// Policy abstraction for domain-specific authorization or business rules.
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IPolicy<in TDomainEvent>
    where TDomainEvent : IDomainEvent
{
    Task Execute (TDomainEvent domainEvent);
}