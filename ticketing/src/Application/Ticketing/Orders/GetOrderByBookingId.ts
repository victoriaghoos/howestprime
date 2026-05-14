import type { UseCase } from '@/Application/Ports/mod.ts';
import type { OrderData } from './OrderData.ts';
import type { GetOrderByBookingIdQueryPort } from '@/Application/Ports/Queries/GetOrderByBookingIdQueryPort.ts';
import { OrderNotFoundException } from '@/Domain/Ticketing/Orders/OrderExceptions.ts';

export interface GetOrderByBookingIdInput {
    bookingId: string;
}

export class GetOrderByBookingId implements UseCase<GetOrderByBookingIdInput, OrderData> {
    private readonly _query: GetOrderByBookingIdQueryPort;

    constructor(query: GetOrderByBookingIdQueryPort) {
        this._query = query;
    }

    async execute(input: GetOrderByBookingIdInput): Promise<OrderData> {
        const resultOptional = await this._query.fetch(input.bookingId);

        if (!resultOptional.isPresent) {
            throw new OrderNotFoundException(input.bookingId); 
        }

        // 3. Retourneer platte OrderData DTO
        return resultOptional.value;
    }
}