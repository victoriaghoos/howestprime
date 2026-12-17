import { assertEquals, assertExists } from '@std/assert';
import { WhenPaymentSucceededThenMarkOrderAsPaid } from '@/Application/Ticketing/Orders/WhenPaymentSucceededThenMarkOrderAsPaid.ts';
import type { UseCase, Logger } from '@/Application/Ports/mod.ts';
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

Deno.test('WhenPaymentSucceededThenMarkOrderAsPaid - handle - logs when logger provided and executes use case', async () => {
    let executeWasCalled = false;

    const mockUseCase: UseCase<MarkOrderAsPaidInput, void> = {
        execute: async (_input: MarkOrderAsPaidInput) => {
            executeWasCalled = true;
        },
    } as unknown as UseCase<MarkOrderAsPaidInput, void>;

    const logCalls: Array<{ message: unknown; meta?: unknown }> = [];
    const mockLogger: Logger = {
        debug: () => {},
        info: (message?: unknown, meta?: unknown) => {
            logCalls.push({ message, meta });
        },
        warn: () => {},
        error: () => {},
    } as unknown as Logger;

    const policy = new WhenPaymentSucceededThenMarkOrderAsPaid(mockUseCase, mockLogger);

    const paymentId = 'pay-1';
    const orderId = 'order-2';
    const bookingId = 'book-3';

    const event = PaymentSucceeded.create(paymentId, orderId, bookingId);

    await policy.handle(event);

    assertEquals(executeWasCalled, true);
    assertEquals(logCalls.length, 3);

    const entry0 = logCalls[0];
    assertExists(entry0);
    assertEquals(entry0.message, 'WhenPaymentSucceededThenMarkOrderAsPaid.handle triggered');
    // meta passed in first log contains paymentId, orderId, bookingId
    const firstMeta: any = entry0.meta;
    assertExists(firstMeta);
    assertEquals(firstMeta.orderId, orderId);

    const entry1 = logCalls[1];
    assertExists(entry1);
    assertEquals(entry1.message, 'About to execute MarkOrderAsPaid use case');
    const secondMeta: any = entry1.meta;
    assertExists(secondMeta);
    assertEquals(secondMeta.orderId, orderId);

    const entry2 = logCalls[2];
    assertExists(entry2);
    assertEquals(entry2.message, 'MarkOrderAsPaid use case completed');
    const thirdMeta: any = entry2.meta;
    assertExists(thirdMeta);
    assertEquals(thirdMeta.orderId, orderId);
});
