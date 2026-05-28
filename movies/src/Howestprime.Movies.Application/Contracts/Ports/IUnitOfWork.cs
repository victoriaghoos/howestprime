using Howestprime.Movies.Domain.Shared;

// Driven port Unit of Work contract used by application services to coordinate persistence.
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IUnitOfWork
{
    // prefer IAsyncDisposable to support async cleanup (e.g., DisposeAsync on DbContext).
    Task Do();
    Task Save<TRepository>(IAggregateRoot aggregateRoot) where TRepository : IRepository;
    TRepository Repo<TRepository>() where TRepository : IRepository;
}
