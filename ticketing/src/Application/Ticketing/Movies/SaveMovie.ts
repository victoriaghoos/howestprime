// Creates a movie in response to a registered movie event from microservice movies
import type { UseCase, UnitOfWork, Logger } from "../../Ports/mod.ts"; 
import {
    Movie,
    MovieTitle,
    MovieDuration,
    Genre,
    AgeRating,
    PosterUrl,
} from "@/Domain/Ticketing/Movies/mod.ts"; 

export interface SaveMovieInput {
    movieId: string;
    title: string;
    duration: number;
    genres: string[];
    ageRating: number;
    posterUrl: string;
}

export class SaveMovie implements UseCase<SaveMovieInput, void> {
    private readonly _unitOfWork: UnitOfWork;
    private readonly _logger: Logger;

    constructor(unitOfWork: UnitOfWork, logger: Logger) {
        this._unitOfWork = unitOfWork;
        this._logger = logger;
    }

    async execute(input: SaveMovieInput): Promise<void> {
        this._logger.info("Executing SaveMovie use case", { externalMovieId: input.movieId, title: input.title });

        await this._unitOfWork.do(async () => {
            // Map primitieve input naar Value Objects
            const title = MovieTitle.create(input.title);
            const duration = MovieDuration.create(input.duration);
            const genres = input.genres.map(g => Genre.create(g));
            const ageRating = AgeRating.create(input.ageRating);
            const posterUrl = PosterUrl.create(input.posterUrl);

            this._logger.info("Value objects created", { title: title.value, duration: duration.value });

            // Maak Movie aggregate aan.
            // Movie.create() genereert zelf een nieuwe interne MovieId en bewaart input.movieId als externalMovieId.
            const movie = Movie.create(
                    input.movieId,
                title,
                duration,
                genres,
                ageRating,
                posterUrl
            );

            this._logger.info("Movie aggregate created", { internalMovieId: movie.id.value, externalMovieId: movie.externalMovieId });

            await this._unitOfWork.save(movie);
            
            this._logger.info("Movie snapshot successfully saved", { internalMovieId: movie.id.value, externalMovieId: movie.externalMovieId });
        });
    }
}
