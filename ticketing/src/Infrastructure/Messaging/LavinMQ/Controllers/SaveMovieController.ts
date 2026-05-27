// Implements the AmqpController port to handle MovieRegistered messages from microservice movies and trigger the SaveMovie use case.
import type { UseCase } from '@/Application/Ports/mod.ts';
import type { SaveMovieInput } from '@/Application/Ticketing/Movies/mod.ts';
import type { MovieRegistered } from '../Messages/MovieRegistered.ts';
import type { AmqpController } from '@/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export class SaveMovieController implements AmqpController<MovieRegistered> {
    constructor(
        private readonly _saveMovieUseCase: UseCase<SaveMovieInput, void>,
    ) {}

    async handle(message: MovieRegistered): Promise<void> {
        const input: SaveMovieInput = this.mapMessageToInput(message);

        await this._saveMovieUseCase.execute(input);
    }

    private mapMessageToInput(message: MovieRegistered): SaveMovieInput {
        return {
            movieId: message.movieId,
            title: message.title,
            duration: message.duration,         
            // als message.genres een string is, vangt de controller dit op:
            genres: typeof message.genres === 'string' 
                ? (message.genres as string).split(',').map(g => g.trim()) 
                : message.genres,               
            ageRating: message.ageRating,
            posterUrl: message.posterUrl,
        };
    }
}