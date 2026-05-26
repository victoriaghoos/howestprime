namespace Howestprime.Movies.Domain.Shared.DomainEvents;

// Contract for domain events exposing a fully-qualified name and timestamp.
public interface IDomainEvent
{
    string FQDN { get; }
    DateTime OccurredOn { get; }
}
