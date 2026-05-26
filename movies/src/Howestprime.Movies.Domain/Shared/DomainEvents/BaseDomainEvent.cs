using Howestprime.Movies.Domain.Shared.DomainEvents;

// Minimal base implementation composing an event FQDN and occurrence timestamp.
namespace Howestprime.Movies.Domain.Shared;

public class BaseDomainEvent(
    string eventName,
    string aggregateName,
    string boundedContext = nameof(Movies),
    string companyName = nameof(Howestprime)
) : IDomainEvent
{
    public string FQDN { get; private init; } = $"{companyName}.{boundedContext}.{aggregateName}.{eventName}";
    public DateTime OccurredOn { get; private init; } = DateTime.UtcNow;
}
