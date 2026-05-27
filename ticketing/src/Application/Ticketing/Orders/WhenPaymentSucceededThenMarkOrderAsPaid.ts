// Triggers the order-paid use case when a payment succeeds.
import { type Policy, type UseCase, type Logger } from '../../Ports/mod.ts';
import type { PaymentSucceeded } from '@/Domain/Ticketing/Payments/Events/PaymentSucceeded.ts';
import type { MarkOrderAsPaidInput } from '../Orders/MarkOrderAsPaid.ts';

export class WhenPaymentSucceededThenMarkOrderAsPaid implements Policy<PaymentSucceeded> {
    private readonly _markOrderAsPaid: UseCase<MarkOrderAsPaidInput, void>;
    private readonly _logger?: Logger;

    constructor(markOrderAsPaid: UseCase<MarkOrderAsPaidInput, void>, logger?: Logger) {
        this._markOrderAsPaid = markOrderAsPaid;
        this._logger = logger;
    }

    async handle(event: PaymentSucceeded): Promise<void> {
        this._logger?.info('WhenPaymentSucceededThenMarkOrderAsPaid.handle triggered', {
            paymentId: event.paymentId,
            orderId: event.orderId,
            bookingId: event.bookingId,
        });

        this._logger?.info('About to execute MarkOrderAsPaid use case', {
            orderId: event.orderId,
        });

        await this._markOrderAsPaid.execute({
            orderId: event.orderId
        });

        this._logger?.info('MarkOrderAsPaid use case completed', {
            orderId: event.orderId,
        });
    }
}
