// Re-exports query port contracts and read models used by application use cases.
export {
    type ListSuggestionsQueryPort,
    type SuggestionListItemReadModel,
} from './ListSuggestionsQueryPort.ts';
export {
    type GetSuggestionByIdQueryPort,
    type SuggestionByIdReadModel,
} from './GetSuggestionByIdQueryPort.ts';
