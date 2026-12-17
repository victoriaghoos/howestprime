// Attaches customer details to an existing order.
import type { Logger, UnitOfWork, UseCase } from '@/Application/Ports/mod.ts';
import { DomainException } from '@/Domain/Shared/mod.ts';
import {
    Order,
    OrderId,
    type OrderRepository,
    Customer,
    CustomerSalutation,
    CustomerFirstName,
    CustomerLastName,
    CustomerEmail
} from '@/Domain/Ticketing/Orders/mod.ts';

// input DTO
export interface AddCustomerToOrderInput {
    orderId: string;
    salutation: string;
    firstName: string;
    lastName: string;
    email: string;
    agreeToTerms: boolean;
}

export class AddCustomerToOrder implements UseCase<AddCustomerToOrderInput, void> {
    constructor(
        private readonly _unitOfWork: UnitOfWork,
        private readonly _logger: Logger,
    ) {}

    async execute(input: AddCustomerToOrderInput): Promise<void> {
        this._logger.info('Adding customer to order', { orderId: input.orderId });

        await this._unitOfWork.do(async () => {
            // haal order repo op
            const orderRepo = this._unitOfWork.getRepository<OrderRepository>(Order.name);
            const orderId = OrderId.create(input.orderId);
            const orderOpt = await orderRepo.byId(orderId);

            if (!orderOpt.isPresent) {
                throw new DomainException(`Order with ID ${input.orderId} not found.`);
            }
            
            const order = orderOpt.getOrThrow(
                `Order with id '${input.orderId}' should be present.`
            );

            const customer = Customer.create(
                CustomerSalutation.create(input.salutation),
                CustomerFirstName.create(input.firstName),
                CustomerLastName.create(input.lastName),
                CustomerEmail.create(input.email)
            );

            order.addCustomer(customer, input.agreeToTerms);

            await this._unitOfWork.save(order);

            this._logger.info('Customer successfully added to order', { orderId: input.orderId });
        });
    }
}