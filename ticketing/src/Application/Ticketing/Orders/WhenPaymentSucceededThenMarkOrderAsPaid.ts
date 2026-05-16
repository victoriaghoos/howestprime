import { type Policy, type UseCase } from '../../Ports/mod.ts';
import type { PaymentSucceeded } from '@/Domain/Ticketing/Payments/Events/PaymentSucceeded.ts';
import type { MarkOrderAsPaidInput } from '../Orders/MarkOrderAsPaid.ts';

export class WhenPaymentSucceededThenMarkOrderAsPaid implements Policy<PaymentSucceeded> {
    private readonly _markOrderAsPaid: UseCase<MarkOrderAsPaidInput, void>;

    constructor(markOrderAsPaid: UseCase<MarkOrderAsPaidInput, void>) {
        this._markOrderAsPaid = markOrderAsPaid;
    }

    async handle(event: PaymentSucceeded): Promise<void> {
        await this._markOrderAsPaid.execute({
            orderId: event.orderId
        });
    }
}