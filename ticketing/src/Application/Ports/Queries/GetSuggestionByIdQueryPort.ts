// Declares the read port for fetching a suggestion by id.
import type { Optional } from '@domaincrafters/std';

export interface SuggestionByIdReadModel {
    id: string;
    email: string;
    title: string;
    description: string;
}

export interface GetSuggestionByIdQueryPort {
    getSuggestionById(suggestionId: string): Promise<Optional<SuggestionByIdReadModel>>;
}
