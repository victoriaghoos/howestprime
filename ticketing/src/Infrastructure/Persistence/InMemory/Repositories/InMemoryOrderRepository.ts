// Implements the OrderRepository port for in-memory persistence.
import { Optional } from '@domaincrafters/std';
import { Order, type OrderId, type OrderRepository } from '@/Domain/Ticketing/Orders/mod.ts';
import { InMemoryContext } from '@/Infrastructure/Persistence/InMemory/Shared/mod.ts';

export class InMemoryOrderRepository implements OrderRepository {
    private readonly _orders: Map<string, Order>;

    constructor(context: InMemoryContext) {
        this._orders = context.getAggregateRoots<OrderId, Order>(Order.name);
    }

    async byId(id: OrderId): Promise<Optional<Order>> {
        const order = this._orders.get(id.value);
        return await Promise.resolve(
            order ? Optional.of<Order>(order) : Optional.empty<Order>()
        );
    }

    async save(order: Order): Promise<void> {
        this._orders.set(order.id.value, order);
        await Promise.resolve();
    }

    async remove(order: Order): Promise<void> {
        this._orders.delete(order.id.value);
        await Promise.resolve();
    }
}