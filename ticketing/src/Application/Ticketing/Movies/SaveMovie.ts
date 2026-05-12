import type { UseCase, UnitOfWork, Logger } from "../../Ports/mod.ts"; 
import {
    Movie,
    MovieId,
    MovieTitle,
    MovieDuration,
    Genre,
    AgeRating,
    PosterUrl,
    type MovieRepository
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
        this._logger.info("Executing SaveMovie use case", { movieId: input.movieId });

        await this._unitOfWork.do(async () => {
            // Haal repo op via de port
            const repo = this._unitOfWork.getRepository<MovieRepository>("Movie");

            // Map primitieve input naar Value Objects
            const movieId = MovieId.create(input.movieId);
            const title = MovieTitle.create(input.title);
            const duration = MovieDuration.create(input.duration);
            const genres = input.genres.map(g => Genre.create(g));
            const ageRating = AgeRating.create(input.ageRating);
            const posterUrl = PosterUrl.create(input.posterUrl);

            // Maak Movie aggregate aan
            const movie = Movie.create(
                movieId,
                title,
                duration,
                genres,
                ageRating,
                posterUrl
            );

            // Persisteer de film
            await repo.save(movie);
            this._logger.info("Movie snapshot successfully saved", { movieId: input.movieId });
        });
    }
}