// public API for movie aggregate, VOs, repositories and exceptions.
export { Movie, MovieId } from './Movie.ts';

export { MovieTitle } from './ValueObjects/MovieTitle.ts';
export { MovieDuration } from './ValueObjects/MovieDuration.ts';
export { Genre } from './ValueObjects/Genre.ts';
export { PosterUrl } from './ValueObjects/PosterUrl.ts';
export { AgeRating } from './ValueObjects/AgeRating.ts';

export * from './MovieExceptions.ts';

export { type MovieRepository } from './MovieRepository.ts';