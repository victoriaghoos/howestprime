using Howestprime.Movies.Domain.Shared.DomainEvents;
using Howestprime.Movies.Infrastructure.Messaging.IntegrationEvents.Shared.Contracts;
using Howestprime.Movies.Infrastructure.Messaging.IntegrationEvents.Shared.Messages;

/// Driven Adapter that listens to internal Domain Events and publishes them as 
/// Integration Events to an external AMQP message broker (LavinMQ).
/// 
/// It implements the IDomainEventListener interface. When the internal IDomainEventPublisher dispatches a domain event (after a successful EF Core database commit), this class catches it. 
/// If the event is in the 'allowedTopics' list (only paymentsucceeded, paymentfailed and ticketsreleased), it translates the event's FQDN into a routing key and sends the serialized JSON payload to the Topic Exchange.
namespace Howestprime.Movies.Infrastructure.Messaging.IntegrationEvents.Shared;

public sealed class AmqpTopicPublisher(
    IAmqpBroker amqpBroker,
    string exchangeName,
    IList<string> allowedTopics,
    string? contentType = "application/json"
) : IDomainEventListener
{

    public bool IsSubscribedTo(IDomainEvent domainEvent)
    {
        return allowedTopics.Contains(RoutingKey(domainEvent));
    }

    public Task Listen(IDomainEvent domainEvent)
    {
        string routingKey = RoutingKey(domainEvent);

        if (IsSubscribedTo(domainEvent))
            amqpBroker.PublishOnTopic(
                exchangeName,
                routingKey,
                 AmqpMessageConverter.Serialize(domainEvent, contentType)
            );
        
        return Task.CompletedTask;
    }

    private static string RoutingKey(IDomainEvent domainEvent)
    {
        return $"{domainEvent.FQDN.ToLower()}";
    }
}
