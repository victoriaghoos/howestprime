
import { Repository } from "../../Shared/mod.ts";
import type { Payment, PaymentId } from "./Payment.ts";

export interface PaymentRepository extends Repository<Payment, PaymentId> {}