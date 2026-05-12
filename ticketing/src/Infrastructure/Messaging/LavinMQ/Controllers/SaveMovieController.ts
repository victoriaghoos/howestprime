import type { UseCase } from '@/Application/Ports/mod.ts';
import type { SaveMovieInput } from '@/Application/Ticketing/Movies/mod.ts';
import type { MovieRegistered } from '../Messages/MovieRegistered.ts';
import type { AmqpController } from '@/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export class SaveMovieController implements AmqpController<MovieRegistered> {
    constructor(
        private readonly _saveMovieUseCase: UseCase<SaveMovieInput, void>,
    ) {}

    async handle(message: MovieRegistered): Promise<void> {
        // ACL: map externe DTO naar Use Case Input
        const input: SaveMovieInput = this.mapMessageToInput(message);

        await this._saveMovieUseCase.execute(input);
    }

    private mapMessageToInput(message: MovieRegistered): SaveMovieInput {
        return {
            movieId: message.movieId,
            title: message.title,
            duration: message.duration,
            genres: message.genres,
            ageRating: message.ageRating,
            posterUrl: message.posterUrl,
        };
    }
}