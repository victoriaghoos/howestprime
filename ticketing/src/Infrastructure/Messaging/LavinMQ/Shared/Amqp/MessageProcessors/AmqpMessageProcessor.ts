// Defines the port for processing AMQP messages.
import type { ConsumerContext } from '../AmqpBrokerConfigurator.ts';

export interface AmqpMessageProcessor {
    process(consumerContext: ConsumerContext): Promise<void>;
}
