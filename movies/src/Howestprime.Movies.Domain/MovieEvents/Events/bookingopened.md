# End-to-end flow: BookingOpened event

## Part 1 — Movies microservice (publisher)

- Controller (BookMovieEventController): map HTTP → `BookMovieEventInput`, call `UseCase.Execute(input)`.
- Use Case BookMovieEvent: load `MovieEvent` via `_unitOfWork.Repo<IMovieEventRepository>()` and call domain method.
- Aggregate: enforce invariants (check room capacity vs visitors), create `Booking` child entity, raise `BookingOpened` (in-memory).
- Persistence: 
  - Use Case calls _unitOfWork.Save(movieEvent): This only tracks the changes in memory, it does not write to the database yet.
  - Use Case calls _unitOfWork.Do(): This is the transactional boundary. It commits all changes to PostgreSQL at once (all-or-nothing atomicity).
  - The PublishDomainEventsInterceptor publishes the event to AMQP (exchange howestprime, routingKey howestprime.movies.movieevent.bookingopened) strictly after the Do() commit is completely successful to prevent ghost-events.

## Part 2 — Ticketing microservice (consumer)

- Consumer: receives AMQP message; adapter/ACL deserializes and validates into `CreateOrderFromBookingInput`.
- Handler: resolves via OperationId in DI and calls `CreateOrderFromBooking` Use Case.
- Use Case: fetches stored Movie aggregate to build immutable `MovieInfo` snapshot, creates `Order` aggregate, generates `Ticket` children, applies pricing based on movie duration.
- Persist: Ticketing UoW saves `Order` to MongoDB with status `Open`.