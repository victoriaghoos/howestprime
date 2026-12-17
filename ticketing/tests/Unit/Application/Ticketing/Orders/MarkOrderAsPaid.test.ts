import { assertEquals, assertExists, assertRejects } from '@std/assert';
import { MarkOrderAsPaid, type MarkOrderAsPaidInput } from '@/Application/Ticketing/Orders/MarkOrderAsPaid.ts';
import type { UnitOfWork } from '@/Application/Ports/mod.ts';
import type { Logger } from '@/Application/Ports/mod.ts';
import type { OrderRepository } from '@/Domain/Ticketing/Orders/OrderRepository.ts';
import { Order } from '@/Domain/Ticketing/Orders/Order.ts';
import {
    Ticket,
    MovieInfo,
    Seat,
    VisitorType,
    BookingId,
    Customer,
    CustomerSalutation,
    CustomerFirstName,
    CustomerLastName,
    CustomerEmail,
} from '@/Domain/Ticketing/Orders/mod.ts';
import {
    MovieTitle,
    MovieDuration,
    Genre,
    PosterUrl,
    AgeRating,
} from '@/Domain/Ticketing/Movies/mod.ts';
import { Money } from '@/Domain/Shared/ValueObjects/Money.ts';
import { NotFoundDomainException, DomainException } from '@/Domain/Shared/mod.ts';
import { Optional } from '@domaincrafters/std';

function createTestOrder(): Order {
    const movieId = '019e3bff-cd28-7d3c-9833-f3bc2736c0fd';
    const title = MovieTitle.create('Test Movie');
    const duration = MovieDuration.create(100);
    const genres = [Genre.create('Drama')];
    const poster = PosterUrl.create('https://example.com/poster.jpg');
    const ageRating = AgeRating.create(12);
    const price = Money.create(10);

    const movieInfo = MovieInfo.create(movieId, title, duration, genres, poster, ageRating, price);
    const seat = Seat.create(1, VisitorType.Standard);
    const ticket = Ticket.create(movieInfo, seat, 'Room 1', new Date());

    return Order.create(BookingId.create('c679fd8f-67c3-46f6-9755-ee77557f13df'), [ticket]);
}

function createOrderWithCustomer(): Order {
    const order = createTestOrder();
    const customer = Customer.create(
        CustomerSalutation.create('Mr.'),
        CustomerFirstName.create('John'),
        CustomerLastName.create('Doe'),
        CustomerEmail.create('john.doe@example.com'),
    );
    order.addCustomer(customer, true);
    return order;
}

Deno.test('MarkOrderAsPaid - execute - order exists and is open - marks order as paid and persists', async () => {
    const order = createOrderWithCustomer();
    let savedOrder: Order | undefined;
    let saveWasCalled = false;
    let transactionFunctionWasCalled = false;
    let getRepositoryWasCalled = false;

    const mockRepository: OrderRepository = {
        byId: async () => Optional.of(order),
    } as unknown as OrderRepository;

    const mockUnitOfWork: UnitOfWork = {
        getRepository: () => {
            getRepositoryWasCalled = true;
            return mockRepository;
        },
        save: async (o: Order) => {
            saveWasCalled = true;
            savedOrder = o;
        },
        do: async (fn: () => Promise<void>) => {
            transactionFunctionWasCalled = true;
            await fn();
        },
    } as unknown as UnitOfWork;

    const mockLogger: Logger = {
        info: () => {},
        error: () => {},
    } as unknown as Logger;

    const useCase = new MarkOrderAsPaid(mockUnitOfWork, mockLogger);
    const validUUID = '550e8400-e29b-41d4-a716-446655440000';
    const input: MarkOrderAsPaidInput = { orderId: validUUID };

    await useCase.execute(input);

    assertEquals(transactionFunctionWasCalled, true);
    assertEquals(getRepositoryWasCalled, true);
    assertEquals(saveWasCalled, true);
    assertExists(savedOrder);
    assertEquals((savedOrder as Order).status.isPaid(), true);
});

Deno.test('MarkOrderAsPaid - execute - order not found - throws NotFoundDomainException', async () => {
    const mockRepository: OrderRepository = {
        byId: async () => Optional.empty<Order>(),
    } as unknown as OrderRepository;

    const mockUnitOfWork: UnitOfWork = {
        getRepository: () => mockRepository,
        do: async (fn: () => Promise<void>) => {
            await fn();
        },
    } as unknown as UnitOfWork;

    const mockLogger: Logger = {
        info: () => {},
        error: () => {},
    } as unknown as Logger;

    const useCase = new MarkOrderAsPaid(mockUnitOfWork, mockLogger);
    const validUUID = '660e8400-e29b-41d4-a716-446655440001';
    const input: MarkOrderAsPaidInput = { orderId: validUUID };

    await assertRejects(
        () => useCase.execute(input),
        NotFoundDomainException,
    );
});

Deno.test('MarkOrderAsPaid - execute - order not open - throws DomainException', async () => {
    const order = createOrderWithCustomer();
    order.cancel();

    const mockRepository: OrderRepository = {
        byId: async () => Optional.of(order),
    } as unknown as OrderRepository;

    const mockUnitOfWork: UnitOfWork = {
        getRepository: () => mockRepository,
        do: async (fn: () => Promise<void>) => {
            await fn();
        },
    } as unknown as UnitOfWork;

    const mockLogger: Logger = {
        info: () => {},
        error: () => {},
    } as unknown as Logger;

    const useCase = new MarkOrderAsPaid(mockUnitOfWork, mockLogger);
    const validUUID = '770e8400-e29b-41d4-a716-446655440002';
    const input: MarkOrderAsPaidInput = { orderId: validUUID };

    await assertRejects(
        () => useCase.execute(input),
        DomainException,
    );
});
