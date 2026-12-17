// Implements the WebApiController port to handle paying for an order.
import type { PayOrderInput } from '@/Application/Ticketing/Payments/mod.ts';
import type { UseCase, Logger } from '@/Application/Ports/mod.ts';
import {
    type RouterContext,
    type WebApiController,
} from '@/Infrastructure/WebApi/Shared/mod.ts';
import { IllegalArgumentException } from '@domaincrafters/std';

export interface PayOrderResponse {
    paymentId: string;
}

export class PayOrderController implements WebApiController {
    constructor(
        private readonly _payOrderUseCase: UseCase<PayOrderInput, string>,
        private readonly _logger?: Logger,
    ) {}

    async handle(ctx: RouterContext<string>): Promise<void> {
        const orderId = this.extractOrderId(ctx);
        this._logger?.info('PayOrderController.handle called', {
            orderId,
            bookingId: ctx.request.body && typeof ctx.request.body === 'object' && 'bookingId' in ctx.request.body 
                ? (ctx.request.body as Record<string, unknown>).bookingId 
                : 'unknown',
        });

        const body = await this.extractRequestBody(orderId, ctx);

        this._logger?.info('About to execute PayOrder use case', {
            orderId,
            bookingId: body.bookingId,
            externalId: body.externalId,
        });

        const paymentId = await this._payOrderUseCase.execute({
            orderId,
            bookingId: body.bookingId,
            externalId: body.externalId,
            paymentMethod: body.paymentMethod,
            cardNumber: body.cardNumber,
            expiryDate: body.expiryDate,
            cvv: body.cvv,
            amount: body.amount,
        });

        this._logger?.info('Payment created successfully', {
            orderId,
            paymentId,
        });

        ctx.response.headers.set(
            'Location',
            `/api/orders/${orderId}/payments/${paymentId}`,
        );
        ctx.response.status = 201;
        ctx.response.type = 'application/json';
        ctx.response.body = { paymentId } as PayOrderResponse;
    }

    private extractOrderId(ctx: RouterContext<string>): string {
        const orderId = ctx.params.orderId;
        if (typeof orderId !== 'string' || orderId.trim().length === 0) {
            throw new IllegalArgumentException('Route parameter orderId is required.');
        }

        return orderId;
    }

    private async extractRequestBody(
        orderId: string,
        ctx: RouterContext<string>,
    ): Promise<PayOrderInput> {
        const value = await ctx.request.body.json();
        console.log('[DEBUG] Incoming payment payload:', value);

        if (!value) {
            throw new IllegalArgumentException('Request body is required.');
        }

        const {
            bookingId,
            externalId,
            paymentMethod,
            cardNumber,
            expiryDate,
            cvv,
            amount,
        } = value as Record<string, unknown>;

        if (
            typeof bookingId !== 'string' ||
            bookingId.trim().length === 0
        ) {
            throw new IllegalArgumentException(
                'Body property bookingId is required and must be a non-empty string.',
            );
        }

        if (
            typeof externalId !== 'string' ||
            externalId.trim().length === 0
        ) {
            throw new IllegalArgumentException(
                'Body property externalId is required and must be a non-empty string.',
            );
        }

        if (typeof paymentMethod !== 'string' || paymentMethod.trim().length === 0) {
            throw new IllegalArgumentException(
                'Body property paymentMethod is required and must be a non-empty string.',
            );
        }

        if (
            typeof cardNumber !== 'string' ||
            cardNumber.trim().length === 0
        ) {
            throw new IllegalArgumentException(
                'Body property cardNumber is required and must be a non-empty string.',
            );
        }

        if (
            typeof expiryDate !== 'string' ||
            expiryDate.trim().length === 0
        ) {
            throw new IllegalArgumentException(
                'Body property expiryDate is required and must be a non-empty string.',
            );
        }

        if (typeof cvv !== 'string' || cvv.trim().length === 0) {
            throw new IllegalArgumentException(
                'Body property cvv is required and must be a non-empty string.',
            );
        }

        if (typeof amount !== 'number' || amount <= 0) {
            throw new IllegalArgumentException(
                'Body property amount is required and must be a positive number.',
            );
        }

        return {
            orderId,
            bookingId,
            externalId,
            paymentMethod,
            cardNumber,
            expiryDate,
            cvv,
            amount,
        };
    }
}
