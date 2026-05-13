export interface BookingOpened {
	bookingId: string;
	movieId: string;
	room: string;
	showtime: string;
	standardVisitors: number;
	discountedVisitors: number;
	seatNumbers: number[];
}
