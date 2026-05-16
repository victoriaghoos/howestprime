import { assertEquals, assertExists } from '@std/assert';
import { WhenOrderPaidThenReleaseTickets } from '@/Application/Ticketing/Orders/WhenOrderPaidThenReleaseTickets.ts';
import type { UseCase } from '@/Application/Ports/mod.ts';
import type { ReleaseTicketsInput } from '@/Application/Ticketing/Orders/ReleaseTickets.ts';
import { OrderPaid } from '@/Domain/Ticketing/Orders/Events/OrderPaid.ts';

Deno.test('WhenOrderPaidThenReleaseTickets - handle - executes ReleaseTickets use case with OrderPaid event orderId', async () => {
    let executeWasCalled = false;
    let receivedInput: ReleaseTicketsInput | undefined;

    const mockUseCase: UseCase<ReleaseTicketsInput, void> = {
        execute: async (input: ReleaseTicketsInput) => {
            executeWasCalled = true;
            receivedInput = input;
        },
    } as unknown as UseCase<ReleaseTicketsInput, void>;

    const policy = new WhenOrderPaidThenReleaseTickets(mockUseCase);

    const event = OrderPaid.create('order-456', 'booking-789');

    await policy.handle(event);

    assertEquals(executeWasCalled, true);
    assertExists(receivedInput);
    assertEquals((receivedInput as ReleaseTicketsInput).orderId, 'order-456');
});

Deno.test('WhenOrderPaidThenReleaseTickets - handle - policy extracts correct orderId from OrderPaid event', async () => {
    let receivedInput: ReleaseTicketsInput | undefined;

    const mockUseCase: UseCase<ReleaseTicketsInput, void> = {
        execute: async (input: ReleaseTicketsInput) => {
            receivedInput = input;
        },
    } as unknown as UseCase<ReleaseTicketsInput, void>;

    const policy = new WhenOrderPaidThenReleaseTickets(mockUseCase);

    const orderId = 'order-xyz';
    const bookingId = 'booking-def';

    const event = OrderPaid.create(orderId, bookingId);

    await policy.handle(event);

    assertExists(receivedInput);
    assertEquals((receivedInput as ReleaseTicketsInput).orderId, orderId);
});
