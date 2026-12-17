// Implements the PaymentService port for processing online payments.
import type { PaymentRequest, PaymentResponse } from '@/Application/Ports/Gateways/PaymentService.ts';
import type { PaymentService } from '@/Application/Ports/Gateways/PaymentService.ts';

export class OnlinePaymentService implements PaymentService {
    pay(request: PaymentRequest): Promise<PaymentResponse> {
        // Simulate payment gateway call

        try {
            if (
                !request.cardNumber ||
                !request.expiryDate ||
                !request.cvv ||
                request.amount <= 0
            ) {
                return Promise.resolve({
                    success: false,
                    failureReason: 'Invalid payment details provided',
                });
            }

            // Simulate a 90% success rate for testing
            const isSuccess = Math.random() < 0.9;

            if (isSuccess) {
                return Promise.resolve({
                    success: true,
                });
            } else {
                return Promise.resolve({
                    success: false,
                    failureReason: 'Payment gateway declined the transaction. Please verify card details and try again.',
                });
            }
        } catch (error) {
            return Promise.resolve({
                success: false,
                failureReason: `Payment service error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            });
        }
    }
}