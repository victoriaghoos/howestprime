
# Event-driven flow

## Phase 1: CreateOrderFromBooking (FR02)

1. The Trigger: Event Reception (Infrastructure)
   - File: `src/Infrastructure/Messaging/LavinMQ/Controllers/CreateOrderFromBookingController.ts`.
   - As soon as the customer starts a booking in the Movies microservice, Movies publishes the external integration event `BookingOpened`.
   - The Ticketing infrastructure listens for this. The `CreateOrderFromBookingController` catches the message, parses the payload (which contains `BookingId`, `MovieId`, `room`, `showtime`, `visitors`, and `seatNumbers`), and calls the Application Layer via the Driving Port: `this._useCase.execute(input)`.

2. Orchestration & Data Retrieval (Application)
   - File: `src/Application/Ticketing/Orders/CreateOrderFromBooking.ts`.
   - The Use Case takes control and starts a new Unit of Work transaction (`_unitOfWork.do(...)`).
   - Crucial step: Because the payload does not contain movie details, the Use Case first retrieves the local `Movie` aggregate based on the `MovieId` via the `MovieRepository`. (This is the local copy of the movie that was stored in the Ticketing database in FR01 via the `MovieRegistered` event).

3. Domain Mutation & Aggregate Creation (Domain)
   - Files: `src/Domain/Ticketing/Orders/Order.ts` and `src/Domain/Ticketing/Orders/Ticket.ts`.
   - Based on the loaded `Movie` entity, the Use Case creates an immutable `MovieInfo` snapshot (a Value Object). This permanently locks the movie information (like title and duration) into the order.
   - A brand new `Order` aggregate is created with the initial status `Open`.
   - For each visitor/seat in the payload, the `Order` generates internal `Ticket` child entities containing `Seat` Value Objects for seat assignment.
   - Price calculation: The order price is calculated by summing the tickets (where a discount ticket is `0.9x` the base price of the movie).

4. Persistence (Application & Infrastructure)
   - File: `src/Application/Ticketing/Orders/CreateOrderFromBooking.ts` and the MongoDB Unit of Work.
   - The Use Case calls `await _unitOfWork.save(order)`.
   - The transaction is permanently committed to the database (MongoDB). Unlike later steps, no internal domain events are fired in this specific creation step to trigger policies.
   - The Use Case returns the newly generated `OrderId` as a result.

   Intermediate Phase: Adding Customer Information (FR03)

   The HTTP Request & Routing (Infrastructure)
   File: `src/Infrastructure/WebApi/WebApiRoutes.ts`.
   The frontend sends a POST request with the customer information (JSON with salutation, firstName, lastName, email, and agreeToTerms) to `/api/orders/:orderId/customer`.
   The router links this to the `AddCustomerToOrderController`.
   
   The Driving Adapter (Infrastructure)
   File: `src/Infrastructure/WebApi/Controllers/AddCustomerToOrderController.ts`.
   The controller gets the `orderId` from the URL, parses the body, maps it to the `AddCustomerToOrderInput` DTO, and calls the Use Case via the Driving Port.
   
   Orchestration & Starting Transaction (Application)
   File: `src/Application/Ticketing/Orders/AddCustomerToOrder.ts`.
   The Use Case starts a Unit of Work transaction (`_unitOfWork.do`).
   It retrieves the existing open `Order` from the `OrderRepository` based on the `orderId`. If it doesn't exist, a 404 is thrown.
   It converts the primitive input values into strong Value Objects (like `CustomerEmail`, `CustomerFirstName`, etc.).
   
   Domain Rules & Event Creation (Domain)
   File: `src/Domain/Ticketing/Orders/Order.ts`.
   The Use Case calls a method on the `Order` aggregate to add the customer.
   The aggregate validates that the status is still `Open` and that `agreeToTerms` is `true` (otherwise, a `CannotAddCustomerWhenNotOpenException` or `CustomerMustAgreeToTermsException` is thrown).
   After validation, the aggregate registers the internal domain event `CustomerInfoAdded` in its own memory.
   
   Saving via the Repository & HTTP Response (Application & Infrastructure)
   File: `src/Application/Ticketing/Orders/AddCustomerToOrder.ts` and `AddCustomerToOrderController.ts`.
   The Use Case calls `await _unitOfWork.save(order)` and the change (including the nested `Customer` object) is permanently saved in MongoDB.
   The post-commit interceptor picks up the internal `CustomerInfoAdded` event and publishes it.
   The controller sends a `201 Created` back, in accordance with REST standards, including a `Location` header pointing to `/api/orders/{orderId}`.

   ## Phase 2: Receiving the Payment (FR05)

1. The HTTP Request & Routing (Infrastructure)
   - File: `src/Infrastructure/WebApi/WebApiRoutes.ts`
   - The frontend sends a POST request with the payment details (JSON) to `/api/orders/:orderId/payments`.
   - The Oak router links this route to the `PayOrderController`.

2. The Driving Adapter (Infrastructure)
   - File: `src/Infrastructure/WebApi/Controllers/PayOrderController.ts`
   - The controller gets the `orderId` from the URL and parses the payment details from the body (`externalId`, `paymentMethod`, `cardNumber`, etc.).
   - It maps this to the `PayOrderInput` DTO and calls `this._payOrderUseCase.execute(input)`.

3. The Use Case & Payment (Application & Domain)
   - Files: `src/Application/Ticketing/Payments/PayOrder.ts` & `src/Domain/Ticketing/Payments/Payment.ts`
   - The Use Case starts a Unit of Work (`_unitOfWork.do`).
   - It creates a new `Payment` aggregate with status `pending`.
   - Crucial: It already saves this pending payment via `save()` to secure the intent.
   - It calls the external `PaymentService` (a Gateway/Driven Port) to actually process the payment with the bank.
   - On success, the aggregate is changed to `success`.
   - The aggregate internally registers the domain event: `this.raise(new PaymentSucceeded(...))`.

4. Commit & HTTP Response (Infrastructure)
   - Files: `src/Infrastructure/Persistence/MongoDb/Shared/MongoDbUnitOfWork.ts` & `src/Infrastructure/WebApi/Controllers/PayOrderController.ts`
   - The UoW permanently saves the `Payment` document in MongoDB via the commit.
   - The `PublishDomainEventsMongoDbUnitOfWorkInterceptor` retrieves `PaymentSucceeded` from the entity after the commit and sends it to the `InMemoryDomainEventPublisher`.
   - (Note: The `AmqpTopicPublisher` picks this up in memory and translates it to an external `PaymentSuccess` or `PaymentFailed` payload on LavinMQ.)
   - The controller returns a `201 Created` to the frontend (including a `Location` header and the new `paymentId` in the body).

## Phase 3: Marking the Order as Paid (FR06)

5. The Policy Trigger (Infrastructure & Application)
   - Files: `src/Infrastructure/Events/DomainEvents/PolicyDomainEventListener.ts` and `src/Application/Ticketing/Orders/WhenPaymentSucceededThenMarkOrderAsPaid.ts`
   - The infrastructure listener detects that the `PaymentSucceeded` event has been published on the internal event bus (this is the domain event, not the LavinMQ message).
   - The listener consults the policy mapping (in `src/Application/Policies.ts`) and sees that the policy `WhenPaymentSucceededThenMarkOrderAsPaid` is linked to this event.
   - The Policy is executed. Crucial: The Policy contains no business logic. It acts purely as a 'watchman' or trigger. It gets the Order identification from the event and simply calls the Use Case: `await this._markOrderAsPaid.execute(input)`.

6. The Use Case: MarkOrderAsPaid (Application)
   - File: `src/Application/Ticketing/Orders/MarkOrderAsPaid.ts`
   - The Use Case (the orchestrator) takes over and opens a brand new, isolated database transaction via `_unitOfWork.do(async () => { ... })`.
   - Within this transaction, the Use Case requests the `OrderRepository` and retrieves the specific `Order` aggregate from MongoDB.

7. Domain Mutation & Event Creation (Domain)
   - File: `src/Domain/Ticketing/Orders/Order.ts`
   - The Use Case calls a domain method on the `Order` aggregate (e.g., `order.markAsPaid()`).
   - The `Order` aggregate acts as the gatekeeper and validates the business rules: is the order status still `Open` and have the terms and conditions actually been accepted by the customer?
   - Once everything is valid, the `Order` internally changes its status (`_status`) from `Open` to `Paid`.
   - Immediately after this status change, the aggregate registers the internal domain event in its own memory list: `this.raise(new OrderPaid(...))`.

8. Saving & Publishing Next Event (Application & Infrastructure)
   - File: `src/Infrastructure/Persistence/MongoDb/Shared/MongoDbUnitOfWork.ts`
   - The Use Case calls `await _unitOfWork.save(order)` and the `do(...)` block commits the transaction in MongoDB.
   - Immediately after the commit, the `PublishDomainEventsMongoDbUnitOfWorkInterceptor` pulls the fresh `OrderPaid` event from the `Order` and sends it to the `InMemoryDomainEventPublisher`.

## Phase 4: Releasing the Tickets (FR07)

9. The Second Policy Trigger (Infrastructure & Application)
   - Files: `src/Infrastructure/Events/DomainEvents/PolicyDomainEventListener.ts` and `src/Application/Ticketing/Orders/WhenOrderPaidThenReleaseTickets.ts`
   - The infrastructure listener picks up the internal `OrderPaid` domain event and activates the linked policy: `WhenOrderPaidThenReleaseTickets`.
   - This policy delegates directly to the Use Case by calling `await this._releaseTickets.execute(...)`.

10. The Use Case: ReleaseTickets (Application)
    - File: `src/Application/Ticketing/Orders/ReleaseTickets.ts`
    - The Use Case opens an isolated Unit of Work transaction for the third time (`_unitOfWork.do`) and retrieves the `Order` aggregate (status `Paid`) from MongoDB.

11. Domain Mutation & Event Creation (Domain)
    - File: `src/Domain/Ticketing/Orders/Order.ts`
    - The Use Case calls a domain method (e.g., `order.releaseTickets()`).
    - The `Order` aggregate internally releases its `Ticket` child entities and changes its status from `Paid` to `ticketReleased`.
    - The aggregate registers the `TicketsReleased` domain event in memory (full of data: order ID, individual tickets, and customer information).

12. Final Storage & Publication to LavinMQ (Infrastructure)
    - Files: `MongoDbUnitOfWork.ts` and `src/Infrastructure/Messaging/LavinMQ/Shared/Amqp/AmqpTopicPublisher.ts`
    - The transaction is safely committed in MongoDB.
    - The post-commit interceptor picks up the `TicketsReleased` event.
    - The `AmqpTopicPublisher` translates the event into an AMQP network message and publishes it on the LavinMQ message broker (on the exchange `howestprime` with the routing key `howestprime.ticketing.order.ticketsreleased`).
