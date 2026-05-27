// Defines the port for handling AMQP messages.
export interface AmqpController<Request> {
    handle(request: Request): Promise<void>;
}
