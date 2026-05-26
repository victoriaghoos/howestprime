// port defining persistence operations for movie aggregates, keeping domain decoupled.
import { Repository } from "../../Shared/mod.ts"; 
import type { Optional } from '@domaincrafters/std';
import type { Movie, MovieId } from "./Movie.ts";

export interface MovieRepository extends Repository<Movie, MovieId> {
	byExternalMovieId(externalMovieId: string): Promise<Optional<Movie>>;
}