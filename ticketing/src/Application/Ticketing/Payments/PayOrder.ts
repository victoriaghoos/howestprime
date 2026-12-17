// Coordinates payment execution for a confirmed order.
import type { Logger, UnitOfWork, UseCase } from '@/Application/Ports/mod.ts';
import type { PaymentService } from '@/Application/Ports/Gateways/PaymentService.ts';
import type { PaymentRepository } from '@/Domain/Ticketing/Payments/mod.ts';

import {
    Payment,
    ExternalId,
    PaymentMethod,
    CardNumber,
    ExpiryDate,
    CVV,
    PaymentAmount,
    FailureReason,
} from '@/Domain/Ticketing/Payments/mod.ts';

import { OrderId, BookingId } from '@/Domain/Ticketing/Orders/mod.ts';

export interface PayOrderInput {
    orderId: string;
    bookingId: string;
    externalId: string;
    paymentMethod: string;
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
        this._logger.info('Starting payment processing for order', {
            orderId: input.orderId,
            bookingId: input.bookingId,
            externalId: input.externalId,
            amount: input.amount,
        });

        return await this._unitOfWork.do<string>(async () => {
            this._unitOfWork.getRepository<PaymentRepository>('Payment');

            this._logger.info('Creating value objects from input', {
                orderId: input.orderId,
                bookingId: input.bookingId,
            });

            const orderId = OrderId.create(input.orderId);
            const bookingId = BookingId.create(input.bookingId);
            const externalId = ExternalId.create(input.externalId);
            const method = PaymentMethod.create(input.paymentMethod);
            const cardNumber = CardNumber.create(input.cardNumber);
            const expiryDate = ExpiryDate.create(input.expiryDate);
            const cvv = CVV.create(input.cvv);
            const amount = PaymentAmount.create(input.amount);

            this._logger.info('Value objects created successfully', {
                orderId: orderId.value,
                bookingId: bookingId.value,
            });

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

            this._logger.info('Payment aggregate created', {
                paymentId: payment.id.value,
                orderId: orderId.value,
                bookingId: bookingId.value,
            });

            await this._unitOfWork.save(payment);

            this._logger.info('Payment aggregate saved, about to call payment service', {
                paymentId: payment.id.value,
                orderId: orderId.value,
                amount: input.amount,
            });

            const response = await this._paymentService.pay({
                amount: input.amount,
                cardNumber: input.cardNumber,
                expiryDate: input.expiryDate,
                cvv: input.cvv,
                paymentMethod: input.paymentMethod
            });

            if (response.success) {
                this._logger.info('Payment service returned success, marking payment as succeeded', {
                    paymentId: payment.id.value,
                    orderId: orderId.value,
                });
                payment.markAsSucceeded();
                this._logger.info('Payment succeeded', {
                    paymentId: payment.id.value,
                    orderId: orderId.value,
                });
            } else {
                const reasonStr = response.failureReason && response.failureReason.trim() !== '' 
                    ? response.failureReason 
                    : 'Unknown payment provider error';
                    
                const reason = FailureReason.create(reasonStr);
                payment.markAsFailed(reason);
                this._logger.warn('Payment failed', {
                    paymentId: payment.id.value,
                    reason: reason.value,
                });
            }

            await this._unitOfWork.save(payment);

            this._logger.info('PayOrder.execute completed successfully', {
                paymentId: payment.id.value,
                orderId: orderId.value,
            });

            return payment.id.value;
        });
    }
}
