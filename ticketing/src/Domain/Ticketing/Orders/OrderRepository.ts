import { Repository } from "../../Shared/mod.ts";
import type { Order, OrderId } from "./Order.ts";

export interface OrderRepository extends Repository<Order, OrderId> {}