import type { UseCase, UnitOfWork, Logger } from '../Contracts/Ports/mod.ts';
import type { PaymentService } from '../Ports/Gateways/PaymentService.ts';
import type { PaymentRepository } from '../../Domain/Ticketing/Payments/mod.ts';

import {
    Payment,
    ExternalId,
    PaymentMethod,
    CardNumber,
    ExpiryDate,
    CVV,
    PaymentAmount,
    FailureReason,
} from '../../Domain/Ticketing/Payments/mod.ts';

import { OrderId, BookingId } from '../../Domain/Ticketing/Orders/mod.ts';

export interface PayOrderInput {
    orderId: string;
    bookingId: string;
    externalId: string;
    method: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    amount: number;
}

export class PayOrder implements UseCase<PayOrderInput, string> {
    private readonly _unitOfWork: UnitOfWork;
    private readonly _paymentService: PaymentService;
    private readonly _logger: Logger;

    constructor(
        unitOfWork: UnitOfWork,
        paymentService: PaymentService,
        logger: Logger
    ) {
        this._unitOfWork = unitOfWork;
        this._paymentService = paymentService;
        this._logger = logger;
    }

    async execute(input: PayOrderInput): Promise<string> {
        this._logger.info('Starting payment processing for order', { orderId: input.orderId });

        return await this._unitOfWork.do<string>(async () => {
            const repo = this._unitOfWork.getRepository<PaymentRepository>('Payment');

            const orderId = OrderId.create(input.orderId);
            const bookingId = BookingId.create(input.bookingId);
            const externalId = ExternalId.create(input.externalId);
            const method = PaymentMethod.create(input.method);
            const cardNumber = CardNumber.create(input.cardNumber);
            const expiryDate = ExpiryDate.create(input.expiryDate);
            const cvv = CVV.create(input.cvv);
            const amount = PaymentAmount.create(input.amount);

            const payment = Payment.create(
                orderId,
                bookingId,
                externalId,
                method,
                cardNumber,
                expiryDate,
                cvv,
                amount
            );

            await this._unitOfWork.save(payment);

            const response = await this._paymentService.pay({
                amount: input.amount,
                cardNumber: input.cardNumber,
                expiryDate: input.expiryDate,
                cvv: input.cvv,
                paymentMethod: input.method
            });

            if (response.success) {
                payment.markAsSucceeded();
                this._logger.info('Payment succeeded', { paymentId: payment.id.value });
            } else {
                const reasonStr = response.failureReason && response.failureReason.trim() !== '' 
                    ? response.failureReason 
                    : 'Unknown payment provider error';
                    
                const reason = FailureReason.create(reasonStr);
                payment.markAsFailed(reason);
                this._logger.warn('Payment failed', { paymentId: payment.id.value, reason: reason.value });
            }

            await this._unitOfWork.save(payment);

            return payment.id.value;
        });
    }
}