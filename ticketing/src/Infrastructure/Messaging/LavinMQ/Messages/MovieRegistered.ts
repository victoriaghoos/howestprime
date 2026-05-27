// Defines the contract for the MovieRegistered message.
export interface MovieRegistered {
    movieId: string;
    title: string;
    releaseYear?: number; 
    duration: number;
    genres: string[];
    actors?: string[];
    ageRating: number;
    posterUrl: string;
}