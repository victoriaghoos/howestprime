
# Event-driven flow: Payment → Order → Tickets 

## Fase 1: CreateOrderFromBooking (FR02)

1. De Trigger: Event Ontvangst (Infrastructure)
   - Bestand: `src/Infrastructure/Messaging/LavinMQ/Controllers/CreateOrderFromBookingController.ts`.
   - Zodra de klant in de Movies microservice een boeking start, publiceert Movies het externe integratie-event `BookingOpened`.
   - De infrastructuur van Ticketing luistert hiernaar. De `CreateOrderFromBookingController` vangt het bericht op, parst de payload (die het `BookingId`, `MovieId`, `room`, `showtime`, `visitors` en `seatNumbers` bevat), en roept de Applicatielaag aan via de Driving Port: `this._useCase.execute(input)`.

2. De Orkestratie & Data Ophalen (Application)
   - Bestand: `src/Application/Ticketing/Orders/CreateOrderFromBooking.ts`.
   - De Use Case neemt de controle en start een nieuwe Unit of Work transactie (`_unitOfWork.do(...)`).
   - Cruciale stap: Omdat de payload geen filmdetails bevat, haalt de Use Case via de `MovieRepository` eerst het lokale `Movie` aggregaat op basis van het `MovieId`. (Dit is de lokale kopie van de film die in FR01 via het `MovieRegistered` event in de database van Ticketing was opgeslagen).

3. Domeinmutatie & Aggregaat Creatie (Domain)
   - Bestanden: `src/Domain/Ticketing/Orders/Order.ts` en `src/Domain/Ticketing/Orders/Ticket.ts`.
   - Op basis van de ingeladen `Movie` entiteit creëert de Use Case een onveranderlijk `MovieInfo` snapshot (een Value Object). Hierdoor wordt de filminformatie (zoals titel en speelduur) definitief vastgezet in de bestelling.
   - Er wordt een gloednieuw `Order` aggregaat aangemaakt met de initiële status `Open`.
   - Voor elke bezoeker/stoel in de payload genereert de `Order` interne `Ticket` child-entiteiten met daarin `Seat` Value Objects voor de stoeltoewijzing.
   - Prijsberekening: De prijs van de order wordt berekend door de som te nemen van de tickets (waarbij een discount-ticket `0.9x` de basisprijs van de film is).

4. Persistentie (Application & Infrastructure)
   - Bestand: `src/Application/Ticketing/Orders/CreateOrderFromBooking.ts` en de MongoDB Unit of Work.
   - De Use Case roept `await _unitOfWork.save(order)` aan.
   - De transactie wordt definitief gecommit naar de database (MongoDB). In tegenstelling tot de latere stappen, worden er in deze specifieke creatiestap nog geen interne domeinevents afgevuurd om policies te triggeren.
   - De Use Case geeft het nieuw gegenereerde `OrderId` terug als resultaat.

   Tussenfase: Klantinformatie Toevoegen (FR03)

   De HTTP Request & Routing (Infrastructure)
   Bestand: `src/Infrastructure/WebApi/WebApiRoutes.ts`.
   De frontend stuurt een POST-request met de klantinformatie (JSON met salutation, firstName, lastName, email en agreeToTerms) naar `/api/orders/:orderId/customer`.
   De router koppelt dit aan de `AddCustomerToOrderController`.
   De Driving Adapter (Infrastructure)
   Bestand: `src/Infrastructure/WebApi/Controllers/AddCustomerToOrderController.ts`.
   De controller haalt het `orderId` uit de URL, parst de body, mapt dit naar het `AddCustomerToOrderInput` DTO en roept de Use Case aan via de Driving Port.
   Orkestratie & Transactie starten (Application)
   Bestand: `src/Application/Ticketing/Orders/AddCustomerToOrder.ts`.
   De Use Case start een Unit of Work transactie (`_unitOfWork.do`).
   Het haalt de bestaande open `Order` op uit de `OrderRepository` op basis van het `orderId`. Als deze niet bestaat, wordt een 404 gegooid.
   Het zet de primitieve inputwaarden om in sterke Value Objects (zoals `CustomerEmail`, `CustomerFirstName`, etc.).
   Domeinregels & Event Creatie (Domain)
   Bestand: `src/Domain/Ticketing/Orders/Order.ts`.
   De Use Case roept een methode aan op het `Order` aggregaat om de klant toe te voegen.
   Het aggregaat valideert of de status nog `Open` is en of `agreeToTerms` op `true` staat (anders volgt er een `CannotAddCustomerWhenNotOpenException` of `CustomerMustAgreeToTermsException`).
   Na validatie registreert het aggregaat in zijn eigen geheugen het interne domeinevent `CustomerInfoAdded`.
   Opslaan via de Repository & HTTP Response (Application & Infrastructure)
   Bestand: `src/Application/Ticketing/Orders/AddCustomerToOrder.ts` en `AddCustomerToOrderController.ts`.
   De Use Case roept `await _unitOfWork.save(order)` aan en de wijziging (inclusief het geneste `Customer` object) wordt definitief in MongoDB vastgelegd.
   De post-commit interceptor pikt het interne `CustomerInfoAdded` event op en publiceert dit.
   De controller stuurt conform de REST-standaarden een `201 Created` terug, inclusief een `Location` header die wijst naar `/api/orders/{orderId}`.

   ## Fase 2: De Betaling Ontvangen (FR05)

1. De HTTP Request & Routing (Infrastructure)
   - Bestand: `src/Infrastructure/WebApi/WebApiRoutes.ts`
   - De frontend stuurt een POST-request met de betalingsgegevens (JSON) naar `/api/orders/:orderId/payments`.
   - De Oak-router koppelt deze route aan de `PayOrderController`.

2. De Driving Adapter (Infrastructure)
   - Bestand: `src/Infrastructure/WebApi/Controllers/PayOrderController.ts`
   - De controller haalt het `orderId` uit de URL en parst de betaalgegevens uit de body (`externalId`, `paymentMethod`, `cardNumber`, enz.).
   - Het mapt dit naar het `PayOrderInput` DTO en roept `this._payOrderUseCase.execute(input)` aan.

3. De Use Case & Betaling (Application & Domain)
   - Bestanden: `src/Application/Ticketing/Payments/PayOrder.ts` & `src/Domain/Ticketing/Payments/Payment.ts`
   - De Use Case start een Unit of Work (`_unitOfWork.do`).
   - Het maakt een nieuw `Payment` aggregaat aan met status `pending`.
   - Cruciaal: Het bewaart deze pending betaling alvast via `save()` om de intentie veilig te stellen.
   - Het roept de externe `PaymentService` (een Gateway/Driven Port) aan om de betaling effectief te verwerken bij de bank.
   - Bij succes wordt het aggregaat gewijzigd naar `success`.
   - Het aggregaat registreert intern het domeinevent: `this.raise(new PaymentSucceeded(...))`.

4. Commit & HTTP Response (Infrastructure)
   - Bestanden: `src/Infrastructure/Persistence/MongoDb/Shared/MongoDbUnitOfWork.ts` & `src/Infrastructure/WebApi/Controllers/PayOrderController.ts`
   - De UoW slaat het `Payment`-document definitief op in MongoDB via de commit.
   - De `PublishDomainEventsMongoDbUnitOfWorkInterceptor` haalt na de commit `PaymentSucceeded` uit de entiteit en stuurt het naar de `InMemoryDomainEventPublisher`.
   - (Let op: de `AmqpTopicPublisher` pikt dit op in het geheugen en vertaalt het naar een externe `PaymentSuccess` of `PaymentFailed` payload op LavinMQ.)
   - De controller retourneert een `201 Created` naar de frontend (inclusief `Location` header en nieuw `paymentId` in de body).

## Fase 3: De Order als Betaald Markeren (FR06)

5. De Policy Trigger (Infrastructure & Application)
   - Bestanden: `src/Infrastructure/Events/DomainEvents/PolicyDomainEventListener.ts` en `src/Application/Ticketing/Orders/WhenPaymentSucceededThenMarkOrderAsPaid.ts`
   - De infrastructuur-listener detecteert dat het `PaymentSucceeded` event is gepubliceerd op de interne event bus (dit is het domeinevent, niet het LavinMQ-bericht).
   - De listener raadpleegt de policy-mapping (in `src/Application/Policies.ts`) en ziet dat de policy `WhenPaymentSucceededThenMarkOrderAsPaid` is gekoppeld aan dit event.
   - De Policy wordt uitgevoerd. Cruciaal: De Policy bevat geen enkele bedrijfslogica. Het fungeert puur als een 'watchman' of trigger. Hij pakt de Order-identificatie uit het event en roept simpelweg de Use Case aan: `await this._markOrderAsPaid.execute(input)`.

6. De Use Case: MarkOrderAsPaid (Application)
   - Bestand: `src/Application/Ticketing/Orders/MarkOrderAsPaid.ts`
   - De Use Case (de orkestrator) neemt de controle over en opent een gloednieuwe, geïsoleerde databasetransactie via `_unitOfWork.do(async () => { ... })`.
   - Binnen deze transactie vraagt de Use Case de `OrderRepository` op en haalt het specifieke `Order` aggregate uit MongoDB.

7. Domeinmutatie & Event Creatie (Domain)
   - Bestand: `src/Domain/Ticketing/Orders/Order.ts`
   - De Use Case roept een domeinmethode aan op het `Order` aggregaat (bijvoorbeeld `order.markAsPaid()`).
   - Het `Order` aggregaat fungeert als de poortwachter en valideert de bedrijfsregels: is de bestelling nog steeds de status `Open` en zijn de algemene voorwaarden daadwerkelijk door de klant geaccepteerd?
   - Zodra alles geldig is, wijzigt de `Order` intern zijn status (`_status`) van `Open` naar `Paid`.
   - Direct na deze statuswijziging, registreert het aggregaat in zijn eigen geheugenlijst het interne domeinevent: `this.raise(new OrderPaid(...))`.

8. Opslaan & Volgend Event Publiceren (Application & Infrastructure)
   - Bestand: `src/Infrastructure/Persistence/MongoDb/Shared/MongoDbUnitOfWork.ts`
   - De Use Case roept `await _unitOfWork.save(order)` aan en het `do(...)` blok commit de transactie in MongoDB.
   - Direct na de commit trekt de `PublishDomainEventsMongoDbUnitOfWorkInterceptor` het kersverse `OrderPaid` event uit de `Order` en stuurt het naar de `InMemoryDomainEventPublisher`.

## Fase 4: De Tickets Vrijgeven (FR07)

9. De Tweede Policy Trigger (Infrastructure & Application)
   - Bestanden: `src/Infrastructure/Events/DomainEvents/PolicyDomainEventListener.ts` en `src/Application/Ticketing/Orders/WhenOrderPaidThenReleaseTickets.ts`
   - De infrastructuur-listener pikt het interne `OrderPaid` domeinevent op en activeert de gekoppelde policy: `WhenOrderPaidThenReleaseTickets`.
   - Deze policy delegeert direct naar de Use Case door `await this._releaseTickets.execute(...)` aan te roepen.

10. De Use Case: ReleaseTickets (Application)
    - Bestand: `src/Application/Ticketing/Orders/ReleaseTickets.ts`
    - De Use Case opent voor de derde keer een geïsoleerde Unit of Work-transactie (`_unitOfWork.do`) en haalt het `Order` aggregaat (status `Paid`) uit MongoDB.

11. Domeinmutatie & Event Creatie (Domain)
    - Bestand: `src/Domain/Ticketing/Orders/Order.ts`
    - De Use Case roept een domeinmethode aan (bijvoorbeeld `order.releaseTickets()`).
    - Het `Order` aggregaat geeft intern zijn `Ticket` child-entiteiten vrij en verandert zijn status van `Paid` naar `ticketReleased`.
    - Het aggregaat registreert in het geheugen het `TicketsReleased` domeinevent (boordevol data: order-ID, losse tickets en klantinformatie).

12. Definitieve Opslag & Publicatie naar LavinMQ (Infrastructure)
    - Bestanden: `MongoDbUnitOfWork.ts` en `src/Infrastructure/Messaging/LavinMQ/Shared/Amqp/AmqpTopicPublisher.ts`
    - De transactie wordt veilig gecommit in MongoDB.
    - De post-commit interceptor pikt het `TicketsReleased` event op.
    - De `AmqpTopicPublisher` vertaalt het event naar een AMQP netwerkbericht en publiceert dit op de LavinMQ message broker (op de exchange `howestprime` met de routing key `howestprime.ticketing.order.ticketsreleased`).
