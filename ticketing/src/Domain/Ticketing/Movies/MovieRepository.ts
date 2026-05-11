import { Repository } from "../../Shared/mod.ts"; 
import type { Movie, MovieId } from "./Movie.ts";

export interface MovieRepository extends Repository<Movie, MovieId> {
}