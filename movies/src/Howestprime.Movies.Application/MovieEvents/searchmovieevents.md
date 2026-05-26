# End-to-end flow: SearchMovieEventsInTimerange query

1. An HTTP request arrives at the `SearchMovieEventsInTimerangeController` (driving adapter).
2. The controller maps query parameters or body to the `SearchMovieEventsInTimerangeInput` DTO.
3. The controller calls the application use case: `SearchMovieEventsInTimerange.Execute(input)`.
4. The use case normalizes and bounds the input dates (defaults, converts to UTC) and validates that `FromDate <= ToDate`.
5. If validation fails the use case raises an argument/validation error which the controller translates into an HTTP `400 Bad Request`.
6. The use case creates a filter object: `new MovieEventDataFilters.ByTimeRange(fromDate, toDate)`.
7. The use case calls the read-port: `ISearchMovieEventsQuery.Fetch(filter)`.
8. The infrastructure query implementation executes an optimized read-model query (SQL/EF LINQ or a dedicated read-store) against `MovieEventData`.
   - The query should project minimal DTOs, apply time-range predicates, sorting and pagination, and avoid loading domain aggregates.
9. The query returns a list of `MovieEventData` DTOs back to the use case.
10. The use case returns the DTO list to the controller, which serializes and sends an HTTP `200 OK` response.
