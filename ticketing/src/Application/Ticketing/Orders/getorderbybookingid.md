# End-to-end flow: GetOrderByBookingId query

1. The HTTP GET request with the `bookingId` arrives at the specific `GetOrderByBookingIdController` (a driving adapter in the Oak framework).
2. The controller maps the URL parameter to the flat `GetOrderByBookingIdInput` DTO.
3. The controller calls the Application Layer Use Case: `_getOrderByBookingIdUseCase.execute(input)`.
4. The Use Case does not create a filter object, but directly calls the Query Port with the string value: `_query.fetch(input.bookingId)`.
5. The infrastructure implementation (`MongoDbGetOrderByBookingIdQuery`) performs an optimized read operation (read-model query) directly in MongoDB via the `MongoDbClient`.
6. The query does not return a list, but directly an `Optional<OrderData>` DTO.
7. The Use Case checks if the `Optional` contains an order (via `isPresent`). If not, the Use Case explicitly throws the custom `OrderNotFoundException`.
8. If the exception is thrown, the `GlobalExceptionHandlerMiddleware` (Deno/Oak middleware) catches it and translates it into a clean HTTP 404 Not Found response.
9.  If the order is found, the Use Case retrieves the DTO from the `Optional` (`optional.value`) and returns this `OrderData` DTO to the controller.
10. The controller uses the `WebApiResult.ok(ctx, data)` utility class from the infrastructure to neatly wrap this DTO in an HTTP 200 OK response with a JSON body for the Oak framework. (Ticketing does not use extra `Responses.Order` mapping or C# `TypedResults.Ok()`).