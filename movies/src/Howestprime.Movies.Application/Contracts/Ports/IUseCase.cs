// PRIMARY PORT (DRIVING)
// Defines the 'front door' of the application layer for a specific use case.
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IUseCase<in Input, Output>
{
    Task<Output> Execute(Input input);
}

public interface IUseCase<in Input>
{
    Task Execute(Input input);
}