import { type UseCase, type UnitOfWork, type Logger } from '../../Ports/mod.ts';
import { OrderId } from '../../../Domain/Ticketing/Orders/Order.ts';
import type { OrderRepository } from '../../../Domain/Ticketing/Orders/OrderRepository.ts';
import { NotFoundDomainException } from '../../../Domain/Shared/mod.ts';

export interface MarkOrderAsPaidInput {
    orderId: string;
}

export class MarkOrderAsPaid implements UseCase<MarkOrderAsPaidInput, void> {
    private readonly _unitOfWork: UnitOfWork;
    private readonly _logger: Logger;

    constructor(unitOfWork: UnitOfWork, logger: Logger) {
        this._unitOfWork = unitOfWork;
        this._logger = logger;
    }

    async execute(input: MarkOrderAsPaidInput): Promise<void> {
        this._logger.info('Marking order as paid', { orderId: input.orderId });

        await this._unitOfWork.do(async () => {
            const repository = this._unitOfWork.getRepository<OrderRepository>('Order');
            const orderId = OrderId.create(input.orderId);
            const optionalOrder = await repository.byId(orderId);

            if (!optionalOrder.isPresent) {
                this._logger.error('Order not found', { orderId: input.orderId });
                throw new NotFoundDomainException(`Order with id ${input.orderId} not found`);
            }

            const order = optionalOrder.value;

            order.markAsPaid();

            await this._unitOfWork.save(order);

            this._logger.info('Order successfully marked as paid', { orderId: input.orderId });
        });
    }
}