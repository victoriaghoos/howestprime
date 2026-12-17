// Declares the read port for fetching order data by booking id.
import type { Optional } from '@domaincrafters/std';
import type { OrderData } from '@/Application/Ticketing/Orders/OrderData.ts';

export interface GetOrderByBookingIdQueryPort {
    /**
     * Geeft een Optional terug, zodat de Use Case veilig kan checken of de order bestaat (om eventueel een 404 te gooien).
     */
    fetch(bookingId: string): Promise<Optional<OrderData>>;
}