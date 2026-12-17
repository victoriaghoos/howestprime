// Defines read models used to return order details.
export interface CustomerData {
    salutation: string;
    firstname: string;
    lastname: string;
    email: string;
}

export interface TicketData {
    ticketId: string;
    seatNumber: number;
    visitorType: string;
    price: number;
    movieId: string;
    room: string;
    showtime: Date;
}

export interface OrderData {
    id: string;
    bookingId: string;
    status: string; 
    price: number;
    agreeToTerms: boolean;
    customer: CustomerData | null;
    tickets: TicketData[];
}