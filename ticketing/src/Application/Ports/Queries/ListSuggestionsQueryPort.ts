// Declares the read port for listing suggestion summaries.
export interface SuggestionListItemReadModel {
    id: string;
    email: string;
    title: string;
    description: string;
}

export interface ListSuggestionsQueryPort {
    listSuggestions(): Promise<SuggestionListItemReadModel[]>;
}
