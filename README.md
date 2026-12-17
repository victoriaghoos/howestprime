# Howestprime

A cinema ticketing platform built as two event-driven microservices, with its Azure infrastructure defined in Terraform.

> **Status: completed.** Solo school project (Howest, Applied Computer Science), built over one semester in 2026.
> The goal was to get hands-on with **software architecture** (hexagonal / ports and adapters) and **system architecture** (cloud infrastructure as code on Microsoft Azure). The commit history shows how it grew.

## Architecture

```mermaid
flowchart TB
    client(["Clients"])

    movies["<b>Movies service</b><br/>C# · .NET<br/>REST API"]
    ticketing["<b>Ticketing service</b><br/>TypeScript · Deno<br/>REST API"]

    pg[("PostgreSQL")]
    mq{{"LavinMQ<br/>message broker"}}
    cosmos[("MongoDB<br/>Cosmos DB")]

    client --> movies
    client --> ticketing
    movies --> pg
    movies <-->|events| mq
    ticketing <-->|events| mq
    ticketing --> cosmos

    classDef movies fill:#6D28D9,stroke:#C4B5FD,color:#fff,stroke-width:2px
    classDef ticketing fill:#2563EB,stroke:#BFDBFE,color:#fff,stroke-width:2px
    classDef data fill:#0F766E,stroke:#99F6E4,color:#fff
    classDef broker fill:#A855F7,stroke:#E9D5FF,color:#fff,stroke-width:2px
    classDef neutral fill:#475569,stroke:#CBD5E1,color:#fff
    class movies movies
    class ticketing ticketing
    class pg,cosmos data
    class mq broker
    class client neutral
```

Both services follow the same **hexagonal architecture**: the domain and application layers do not depend on frameworks or databases. They talk to the outside world through ports (interfaces), and the infrastructure layer provides the adapters: web API, persistence, messaging.

```mermaid
flowchart LR
    subgraph driving["Driving adapters"]
        direction TB
        api["Web API<br/>controllers"]
        consumer["Message<br/>consumers"]
    end

    subgraph core["Application core"]
        direction TB
        uc["Use cases"]
        domain["Domain<br/>entities · rules · events"]
        ports["Ports<br/>interfaces"]
        uc --> domain
        uc --> ports
    end

    subgraph driven["Driven adapters"]
        direction TB
        db["Persistence<br/>EF Core · MongoDB"]
        pub["Message publisher<br/>LavinMQ"]
        pay["Payment service"]
    end

    api --> uc
    consumer --> uc
    ports -.->|implemented by| db
    ports -.->|implemented by| pub
    ports -.->|implemented by| pay

    classDef core fill:#6D28D9,stroke:#C4B5FD,color:#fff,stroke-width:2px
    classDef adapter fill:#475569,stroke:#CBD5E1,color:#fff
    class uc,domain,ports core
    class api,consumer,db,pub,pay adapter
    style driving fill:none,stroke:#8b84c9
    style core fill:none,stroke:#8b84c9
    style driven fill:none,stroke:#8b84c9
```

```
src/
├── Domain/          entities, value objects, domain events, business rules
├── Application/     use cases + ports (repositories, unit of work, policies)
├── Infrastructure/  adapters: Web API, persistence, messaging
└── Main/            composition root: wires adapters to ports
```

## Services

| Service | Stack | Responsibility |
|---|---|---|
| [`movies/`](movies) | C#, .NET, PostgreSQL | Movie catalog, scheduling movie events in rooms, bookings |
| [`ticketing/`](ticketing) | TypeScript, Deno, MongoDB | Orders, payments, tickets, movie suggestions |

**Event flow:** the services never call each other directly; they only exchange events through LavinMQ. The message contracts are documented with AsyncAPI (`config/asyncapi.yaml` in each service).

```mermaid
sequenceDiagram
    actor C as Client
    participant M as Movies
    participant B as LavinMQ
    participant T as Ticketing

    C->>M: Register movie
    M-)B: MovieRegistered
    B-)T: MovieRegistered
    Note over T: Save local copy of movie

    C->>M: Book movie event
    M-)B: BookingOpened
    B-)T: BookingOpened
    Note over T: Create order from booking

    C->>T: Pay order
    alt payment succeeds
        T-)B: PaymentSuccess
        B-)M: PaymentSuccess
        Note over M: Close booking
        Note over T: Mark order as paid,<br/>release tickets
    else payment fails
        T-)B: PaymentFailed
        B-)M: PaymentFailed
        Note over M: Close booking
    end
```

## Infrastructure (`infrastructure/`)

**`azure/`**: Terraform for the production environment on Azure:
- Azure Container Apps environment and Container Registry for the services
- PostgreSQL Flexible Server (Movies) and Cosmos DB with the MongoDB API (Ticketing)
- Key Vault for secrets, with generated database passwords and a user-assigned managed identity to read them
- CloudAMQP (LavinMQ) as message broker, and Log Analytics for logging
- A service principal for CI/CD; Terraform writes its credentials straight into GitHub Actions secrets

**`test-env/`**: Docker Compose setup that runs the full system locally as a test environment.

## CI/CD

Each service has a GitHub Actions pipeline: unit tests → code coverage → build the container image and push it to Azure Container Registry → deploy to Azure Container Apps.

## Testing

Unit tests cover the domain and application layers of both services, using mocked ports (repositories, unit of work, event bus, payment gateway):
- Movies: xUnit (`movies/test/UnitTests`)
- Ticketing: Deno test runner (`ticketing/tests/Unit`)

## Running locally

**Movies**
```bash
cd movies
# copy config/movies-howestprime-dev/.movies-db.howestprime.dev.env.example
# to .movies-db.howestprime.dev.env in the same folder and fill in the values
docker compose -f config/movies-howestprime-dev/docker-compose.yml up -d
dotnet user-secrets set "Database:Username" "<user>" --project src/Howestprime.Movies.Main
dotnet user-secrets set "Database:Password" "<password>" --project src/Howestprime.Movies.Main
dotnet run --project src/Howestprime.Movies.Main
```

**Ticketing**
```bash
cd ticketing
# copy config/.env.example to config/.env and fill in the values;
# the database container reads config/ticketing-howestprime-dev/.ticketing-db.howestprime.dev.env
docker compose -f config/ticketing-howestprime-dev/docker-compose.yml up -d
deno task run
```
`deno task qa` runs type checking, formatting, linting and the tests.

## Notes

- Each service started from a course template (project skeleton and shared building blocks). The domain, use cases, adapters, tests, pipelines and Terraform were built on top of it by me.
- Code comments are partly in Dutch, the language of the course.
- The Azure environment was set up for the course and is no longer live.
- The PostgreSQL firewall rule allows all IP ranges, a deliberate simplification for the assignment. In a real setup this would be a private endpoint or a restricted range.
