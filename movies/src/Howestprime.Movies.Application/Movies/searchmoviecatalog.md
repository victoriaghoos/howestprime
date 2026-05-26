# End-to-end flow: SearchMovieCatalog query

1. An HTTP request arrives at the `SearchMovieCatalogController` (driving adapter).
2. The controller maps HTTP query parameters / JSON body to the `SearchMovieCatalogInput` DTO.
3. The controller calls the application use case: `SearchMovieCatalog.Execute(input)`.
4. The use case performs a lightweight authorization check via `IAuthorizationService.HasPermission(...)`; if unauthorized an `Unauthorized` response is produced.
5. The use case normalizes input (for example: converts `string` genres into `GenreData` DTOs) and applies any defaults.
6. A filter object is created: `new MovieDataFilters.ByTitleAndGenres(title, normalizedGenres)`.
7. The use case calls the query port: `ISearchMovieCatalogQuery.Fetch(filter)`.
8. The infrastructure query implementation translates the filter into an optimized read-model query (SQL/EF LINQ) against the `MovieData` projection.
   - This is a read-only operation and must not load domain aggregates.
   - The query layer can apply projection, sorting, pagination and caching for performance.
9. The query returns a list of `MovieData` DTOs to the use case.
10. The use case returns the DTO list to the controller.
11. The controller serializes the DTOs into an HTTP `200 OK` response with JSON payload.