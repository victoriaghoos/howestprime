// DOMAIN EXCEPTION:
// Represents a strict business rule violation, not a technical crash.
// Thrown early (fail-fast) to guarantee the Domain model is always in a valid state.

namespace Howestprime.Movies.Shared.Exceptions;

public sealed class NotFoundException(string message) : Exception(message)
{
}