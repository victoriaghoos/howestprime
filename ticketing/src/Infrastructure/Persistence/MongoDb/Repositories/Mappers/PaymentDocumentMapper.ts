import type { Document } from '@mongodb';

import {
	Payment,
	PaymentId,
	PaymentMethod,
	CardNumber,
	ExpiryDate,
	CVV,
	ExternalId,
	PaymentAmount,
	PaymentStatus,
	PaymentStatusState,
} from '@/Domain/Ticketing/Payments/mod.ts';
import { OrderId, BookingId } from '@/Domain/Ticketing/Orders/mod.ts';
import type { DocumentMapper } from '@/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

interface PaymentDocumentShape {
	_id?: string;
	id?: string;
	orderId: string;
	bookingId: string;
	externalId: string;
	method: string;
	cardNumber: string;
	expiryDate: string;
	cvv: string;
	amount: number;
	status: PaymentStatusState;
}

export class PaymentDocumentMapper implements DocumentMapper<Payment> {
	toDocument(payment: Payment): Document {
		return {
			_id: payment.paymentId.value,
			orderId: payment.orderId.value,
			bookingId: payment.bookingId.value,
			externalId: payment.externalId.value,
			method: payment.method.value,
			cardNumber: payment.cardNumber.value,
			expiryDate: payment.expiryDate.value,
			cvv: payment.cvv.value,
			amount: payment.amount.value,
			status: payment.status.value,
		};
	}

	reconstitute(document: Document): Payment {
        const snapshot = document as unknown as PaymentDocumentShape;

        const id = PaymentId.create(snapshot._id || snapshot.id);
        const orderId = OrderId.create(snapshot.orderId);
        const bookingId = BookingId.create(snapshot.bookingId);
        const externalId = ExternalId.create(snapshot.externalId);
        const method = PaymentMethod.create(snapshot.method);
        const cardNumber = CardNumber.create(snapshot.cardNumber);
        const expiryDate = ExpiryDate.create(snapshot.expiryDate);
        const cvv = CVV.create(snapshot.cvv);
        const amount = PaymentAmount.create(snapshot.amount);
        const status = PaymentStatus.create(snapshot.status);

        return new (Payment as any)(
            id, orderId, bookingId, externalId, method, 
            cardNumber, expiryDate, cvv, amount, status
        );
    }
}
