# End-to-end flow: FindMovieById query

1. The HTTP request arrives at a specific `FindMovieByIdController`. In this architecture, each use case typically has its own controller file, adhering to the Single Responsibility Principle.
2. The controller maps the HTTP route parameter and user role to the `FindMovieByIdInput` DTO.
3. The controller calls the application use case: `FindMovieById.Execute(input)`.
4. The use case performs an authorization check via `IAuthorizationService.HasPermission(...)`; if unauthorized, it throws an `UnauthorizedAccessException`.
5. A filter object is created: `new MovieDataFilters.ById(input.MovieId)`.
6. The use case calls the query port: `ISearchMovieCatalogQuery.Fetch(filter)`.
7. The infrastructure query implementation translates the filter into an optimized read-model query (SQL/EF LINQ) to find the `MovieData` projection by its ID.
    - This is a read-only operation and must not load the full domain aggregate.
8. The query returns a list containing either one or zero `MovieData` DTOs.
9. The use case checks if a movie was found. If not, it throws a custom `NotFoundException` (from `Shared/Exceptions`) instead of the standard C# `KeyNotFoundException`. The Global Exception Handler middleware then translates this `NotFoundException` into a clean HTTP 404 response.
10. The use case returns the single `MovieData` DTO to the controller.
11. The controller does not serialize the internal `MovieData` DTO directly. Instead, it first maps this internal Application DTO to a specific Web API Response contract via the `Responses.Movie.From(data)` mapping function. This response contract is then wrapped in `TypedResults.Ok()` to be sent as an HTTP 200 OK response. This ensures the public API contract (as described in OpenAPI) remains decoupled from internal DTOs.