// Implements a factory for creating AMQP message controllers with their dependencies resolved.
import { ServiceProvider } from '@domaincrafters/di';

import {
    CreateSuggestionUseCase,
    type CreateSuggestionUseCaseInput,
} from '@/Application/Ticketing/Suggestions/mod.ts';
import {
    SaveMovie,
    type SaveMovieInput,
} from '@/Application/Ticketing/Movies/mod.ts';
import {
    CreateOrderFromBooking,
    type CreateOrderFromBookingInput,
} from '@/Application/Ticketing/Orders/mod.ts';
import type { UseCase } from '@/Application/Ports/mod.ts';
import {
    CreateOrderFromBookingController,
    CreateSuggestionController,
    type CreateSuggestionRequest,
    SaveMovieController,
} from '@/Infrastructure/Messaging/LavinMQ/Controllers/mod.ts';

import {
    type AmqpController,
    type ControllerFactory,
} from '@/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';
import type { ConsumerContext } from '@/Infrastructure/Messaging/LavinMQ/Shared/Amqp/AmqpBrokerConfigurator.ts';
import { IllegalStateException } from '@domaincrafters/std';

export class AmqpControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
        console.log('AmqpControllerFactory initialized', this._serviceProvider.toString());
    }

    create(consumerContext: ConsumerContext): Promise<AmqpController<unknown>> {
        const operationId: string = consumerContext.operationId;
        const eventName: string = consumerContext.eventName;
        const normalizedOperationId = operationId.toLowerCase();

        switch (normalizedOperationId) {
            case 'whenmovieregisteredsavemovie':
                return this.createSaveMovieController();
            case 'whenbookingopenedcreateorderfrombooking':
                return this.createCreateOrderFromBookingController();
            case 'whensuggestionsendcreatesuggestion':
                return this.createCreateSuggestionController();
        }

        const normalizedEventName = eventName.toLowerCase();
        switch (normalizedEventName) {
            case 'howestprime.movies.movie.movieregistered':
                return this.createSaveMovieController();

            case 'howestprime.movies.movieevent.bookingopened':
                return this.createCreateOrderFromBookingController();

            case 'thirdparty.service.demo.suggestion.sendcreatesuggestion':
                return this.createCreateSuggestionController();

            default:
                throw new IllegalStateException(
                    `No controller is defined for operation '${operationId}' and event '${eventName}'`,
                );
        }
    }

    private async createSaveMovieController(): Promise<AmqpController<unknown>> {
        const useCase = (await this._serviceProvider.getService<
            UseCase<SaveMovieInput, void>
        >(SaveMovie.name)).getOrThrow();

        return new SaveMovieController(useCase) as unknown as AmqpController<unknown>;
    }

    private async createCreateOrderFromBookingController(): Promise<AmqpController<unknown>> {
        const useCase = (await this._serviceProvider.getService<
            UseCase<CreateOrderFromBookingInput, string>
        >(CreateOrderFromBooking.name)).getOrThrow();

        return new CreateOrderFromBookingController(useCase) as unknown as AmqpController<unknown>;
    }

    private async createCreateSuggestionController(): Promise<AmqpController<unknown>> {
        const useCase = (await this._serviceProvider.getService<
            UseCase<CreateSuggestionUseCaseInput, string>
        >(CreateSuggestionUseCase.name)).getOrThrow();

        return new CreateSuggestionController(useCase) as AmqpController<CreateSuggestionRequest>;
    }
}
