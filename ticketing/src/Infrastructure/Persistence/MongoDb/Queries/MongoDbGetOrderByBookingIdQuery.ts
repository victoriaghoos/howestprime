// Implements the GetOrderByBookingIdQueryPort port for MongoDB persistence.
import { type Collection, type Document, type Filter } from '@mongodb';
import { Optional } from '@domaincrafters/std';

import type { GetOrderByBookingIdQueryPort } from '@/Application/Ports/Queries/GetOrderByBookingIdQueryPort.ts';
import type { OrderData } from '@/Application/Ticketing/Orders/OrderData.ts';
import { MongoDbClient } from '@/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class MongoDbGetOrderByBookingIdQuery implements GetOrderByBookingIdQueryPort {
    private readonly _collection: Collection<Document>;

    constructor(mongoDbClient: MongoDbClient) {
        this._collection = mongoDbClient.collection<Document>('orders');
    }

    async fetch(bookingId: string): Promise<Optional<OrderData>> {
        const filter: Filter<Document> = {
            bookingId: bookingId,
        } as unknown as Filter<Document>;

        const documents = await this._collection.find(filter).toArray();
        if (documents.length === 0) {
            return Optional.empty<OrderData>();
        }

        const preferredDocument =
            documents.find((document) => this.asString(this.asRecord(document)._id ?? this.asRecord(document).id) !== bookingId)
            ?? documents[0]!;

        return Optional.of<OrderData>(this.mapOrderData(preferredDocument));
    }

    private mapOrderData(document: Document): OrderData {
        const source = this.asRecord(document);
        
        return {
            id: this.asString(source._id ?? source.id),
            bookingId: this.asString(source.bookingId),
            status: this.asString(source.status),
            price: this.asNumber(source.price),
            agreeToTerms: this.asBoolean(source.agreeToTerms),
            customer: this.mapCustomerData(source.customer),
            tickets: this.mapTicketsData(source.tickets),
        };
    }

    private mapCustomerData(data: unknown): OrderData['customer'] {
        if (!data) {
            return null;
        }

        const source = this.asRecord(data);
        return {
            salutation: this.asString(source.salutation),
            firstname: this.asString(source.firstname),
            lastname: this.asString(source.lastname),
            email: this.asString(source.email),
        };
    }

    private mapTicketsData(data: unknown): OrderData['tickets'] {
        if (!Array.isArray(data)) {
            return [];
        }

        return data.map((ticket) => {
            const source = this.asRecord(ticket);
            return {
                ticketId: this.asString(source.ticketId),
                seatNumber: this.asNumber(source.seatNumber),
                visitorType: this.asString(source.visitorType),
                price: this.asNumber(source.price),
                // Movie info is stored nested under movieInfo in the order documents.
                movieId: this.asString((source.movieInfo && (this.asRecord(source.movieInfo).movieId)) ?? source.movieId),
                room: this.asString(source.room),
                showtime: new Date(this.asString(source.showtime)),
            };
        });
    }

    private asRecord(value: unknown): Record<string, unknown> {
        return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};
    }

    private asString(value: unknown): string {
        if (typeof value === 'string') {
            return value;
        }

        if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
            return String(value);
        }

        if (value !== null && typeof value === 'object') {
            const candidate = value as { toString?: () => string };
            if (typeof candidate.toString === 'function') {
                const serialized = candidate.toString();
                return serialized === '[object Object]' ? '' : serialized;
            }
        }

        return '';
    }

    private asNumber(value: unknown): number {
        if (typeof value === 'number') {
            return value;
        }

        if (typeof value === 'string') {
            const parsed = parseFloat(value);
            return isNaN(parsed) ? 0 : parsed;
        }

        return 0;
    }

    private asBoolean(value: unknown): boolean {
        return Boolean(value);
    }
}
