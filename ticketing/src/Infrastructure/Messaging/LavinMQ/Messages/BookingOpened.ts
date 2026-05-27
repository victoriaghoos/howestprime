// Defines the contract for the BookingOpened message.
export interface BookingOpened {
	bookingId: string;
	movieId: string;
	room: string;
	showtime: string;
	standardVisitors: number;
	discountedVisitors: number;
	seatNumbers: number[];
}
