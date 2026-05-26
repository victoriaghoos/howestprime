# End-to-end flow: MovieRegistered event

## Part 1 — Movies microservice (the publisher)

1. HTTP `POST` request arrives at `RegisterMovieController` (driving adapter).
2. The controller maps the JSON body to a flat `RegisterMovieInput` DTO.
3. The controller calls the `RegisterMovie` use case via `UseCase.Execute(input)`.
4. The use case takes over orchestration and instructs the domain to create a new movie.
5. `Movie.Create(...)` is called and all parameters are converted into value objects first, such as `MovieTitle`, `MovieDuration`, and `AgeRating`.
6. Validation happens immediately inside those value objects, for example: the title must not be empty and the duration must be positive.
7. If everything is valid, the `Movie` aggregate is created and the `MovieRegistered` domain event is prepared in memory.
8. The use case stores the entity via `_unitOfWork.Save(movie)` and triggers the transaction with `_unitOfWork.Do()`.
9. Entity Framework saves the data to PostgreSQL.
10. After a successful database commit, the `PublishDomainEventsInterceptor` picks up the event.
11. The `AmqpTopicPublisher` converts the internal event into an AMQP message and sends it to LavinMQ.
    - Exchange: `howestprime`
    - RoutingKey: `howestprime.movies.movie.movieRegistered`

## Part 2 — Ticketing microservice (the consumer)

1. The Ticketing background worker receives the message from LavinMQ.
2. Based on the `OperationId` defined in the AsyncAPI contract, the `SaveMovieController` is called.
3. This controller acts as an Anti-Corruption Layer (ACL) and only keeps the fields Ticketing needs.
4. The `SaveMovie` use case is called.
5. The Ticketing domain calculates the price itself using `Money`.
6. The price is based on the movie duration: `0.15 x minutes`.
7. The price is not taken from the Movies event, which shows that Ticketing stays autonomous.
8. The Ticketing service creates its own internal `Movie` aggregate as an immutable snapshot of the movie.
9. This snapshot will be used later as a reference when orders are created.
10. The Ticketing Unit of Work stores the movie snapshot in its own MongoDB through the `MovieRepository`.
11. Ticketing is now ready to handle orders for this movie in the future.
