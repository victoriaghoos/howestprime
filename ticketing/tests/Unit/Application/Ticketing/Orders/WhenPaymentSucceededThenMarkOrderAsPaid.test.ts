import { assertEquals, assertExists } from '@std/assert';
import { WhenPaymentSucceededThenMarkOrderAsPaid } from '@/Application/Ticketing/Orders/WhenPaymentSucceededThenMarkOrderAsPaid.ts';
import type { UseCase } from '@/Application/Ports/mod.ts';
import type { MarkOrderAsPaidInput } from '@/Application/Ticketing/Orders/MarkOrderAsPaid.ts';
import { PaymentSucceeded } from '@/Domain/Ticketing/Payments/Events/PaymentSucceeded.ts';

Deno.test('WhenPaymentSucceededThenMarkOrderAsPaid - handle - executes MarkOrderAsPaid use case with payment event orderId', async () => {
    let executeWasCalled = false;
    let receivedInput: MarkOrderAsPaidInput | undefined;

    const mockUseCase: UseCase<MarkOrderAsPaidInput, void> = {
        execute: async (input: MarkOrderAsPaidInput) => {
            executeWasCalled = true;
            receivedInput = input;
        },
    } as unknown as UseCase<MarkOrderAsPaidInput, void>;

    const policy = new WhenPaymentSucceededThenMarkOrderAsPaid(mockUseCase);

    const event = PaymentSucceeded.create('payment-123', 'order-456', 'booking-789');

    await policy.handle(event);

    assertEquals(executeWasCalled, true);
    assertExists(receivedInput);
    assertEquals((receivedInput as MarkOrderAsPaidInput).orderId, 'order-456');
});

Deno.test('WhenPaymentSucceededThenMarkOrderAsPaid - handle - policy extracts correct orderId from PaymentSucceeded event', async () => {
    let receivedInput: MarkOrderAsPaidInput | undefined;

    const mockUseCase: UseCase<MarkOrderAsPaidInput, void> = {
        execute: async (input: MarkOrderAsPaidInput) => {
            receivedInput = input;
        },
    } as unknown as UseCase<MarkOrderAsPaidInput, void>;

    const policy = new WhenPaymentSucceededThenMarkOrderAsPaid(mockUseCase);

    const paymentId = 'payment-xyz';
    const orderId = 'order-abc';
    const bookingId = 'booking-def';

    const event = PaymentSucceeded.create(paymentId, orderId, bookingId);

    await policy.handle(event);

    assertExists(receivedInput);
    assertEquals((receivedInput as MarkOrderAsPaidInput).orderId, orderId);
});
