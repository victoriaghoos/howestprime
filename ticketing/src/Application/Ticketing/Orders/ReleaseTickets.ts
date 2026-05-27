// Releases reserved tickets after payment succeeds.
import { type UseCase, type UnitOfWork, type Logger } from '../../Ports/mod.ts';
import { OrderId } from '../../../Domain/Ticketing/Orders/Order.ts';
import type { OrderRepository } from '../../../Domain/Ticketing/Orders/OrderRepository.ts';
import { NotFoundDomainException } from '../../../Domain/Shared/mod.ts';

export interface ReleaseTicketsInput {
    orderId: string;
}

export class ReleaseTickets implements UseCase<ReleaseTicketsInput, void> {
    private readonly _unitOfWork: UnitOfWork;
    private readonly _logger: Logger;

    constructor(unitOfWork: UnitOfWork, logger: Logger) {
        this._unitOfWork = unitOfWork;
        this._logger = logger;
    }

    async execute(input: ReleaseTicketsInput): Promise<void> {
        this._logger.info('Releasing tickets for order', { orderId: input.orderId });

        await this._unitOfWork.do(async () => {
            const repository = this._unitOfWork.getRepository<OrderRepository>('Order');
            const orderId = OrderId.create(input.orderId);
            const optionalOrder = await repository.byId(orderId);

            if (!optionalOrder.isPresent) {
                this._logger.error('Order not found', { orderId: input.orderId });
                throw new NotFoundDomainException(`Order with id ${input.orderId} not found`);
            }

            const order = optionalOrder.value;

            order.releaseTickets();

            await this._unitOfWork.save(order);

            this._logger.info('Tickets successfully released for order', { orderId: input.orderId });
        });
    }
}
