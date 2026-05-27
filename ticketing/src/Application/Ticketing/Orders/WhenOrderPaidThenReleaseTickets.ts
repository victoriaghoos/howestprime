// Triggers ticket release when an order is paid.
import { type Policy, type UseCase } from '../../Ports/mod.ts';
import type { OrderPaid } from '@/Domain/Ticketing/Orders/Events/OrderPaid.ts';
import type { ReleaseTicketsInput } from '../Orders/ReleaseTickets.ts';

export class WhenOrderPaidThenReleaseTickets implements Policy<OrderPaid> {
    private readonly _releaseTickets: UseCase<ReleaseTicketsInput, void>;

    constructor(releaseTickets: UseCase<ReleaseTicketsInput, void>) {
        this._releaseTickets = releaseTickets;
    }

    async handle(event: OrderPaid): Promise<void> {
        await this._releaseTickets.execute({
            orderId: event.orderId
        });
    }
}
