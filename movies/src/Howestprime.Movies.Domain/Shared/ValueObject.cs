using System.Diagnostics.CodeAnalysis;

// Marker base type for immutable value objects.
namespace Howestprime.Movies.Domain.Shared;

#pragma warning disable S2094
[ExcludeFromCodeCoverage]
public abstract record ValueObject; // This is an intentional marker type
#pragma warning restore S2094