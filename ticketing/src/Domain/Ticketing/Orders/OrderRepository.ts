// persistence port for Order aggregates used by application services/adapters.
import { Repository } from "../../Shared/mod.ts";
import type { Order, OrderId } from "./Order.ts";

export interface OrderRepository extends Repository<Order, OrderId> {}