# Howestprime

A cinema ticketing platform built as two event-driven microservices, with its Azure infrastructure defined in Terraform.

> **Status: completed.** Solo school project (Howest, Applied Computer Science), built over one semester in 2026.
> The goal was to get hands-on with **software architecture** (hexagonal / ports and adapters) and **system architecture** (cloud infrastructure as code on Microsoft Azure). The commit history shows how it grew.

## Architecture

```mermaid
flowchart LR
    subgraph Movies["Movies service · C# / .NET"]
        MAPI[REST API] --> MAPP[Application<br/>use cases]
        MAPP --> MDOM[Domain]
        MAPP --> MDB[(PostgreSQL)]
    end

    subgraph Ticketing["Ticketing service · TypeScript / Deno"]
        TAPI[REST API] --> TAPP[Application<br/>use cases]
        TAPP --> TDOM[Domain]
        TAPP --> TDB[(MongoDB)]
    end

    MB{{LavinMQ<br/>message broker}}

    Movies -- "MovieRegistered<br/>BookingOpened" --> MB
    MB --> Ticketing
    Ticketing -- "PaymentSuccess<br/>PaymentFailed" --> MB
    MB --> Movies
```

Both services follow the same **hexagonal architecture**: the domain and application layers do not depend on frameworks or databases. They talk to the outside world through ports (interfaces), and the infrastructure layer provides the adapters: web API, persistence, messaging.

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

**Event flow:** registering a movie or opening a booking in *Movies* publishes an event. *Ticketing* turns a booking into an order and handles payment. It then publishes `PaymentSuccess` or `PaymentFailed`, and *Movies* closes the booking accordingly. The message contracts are documented with AsyncAPI (`config/asyncapi.yaml` in each service).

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
