// Domain Repository (DDD/Clean Arch): `SuggestionRepository` — persistence interface for Suggestion aggregates, keeping domain logic persistence-agnostic.
import type { Repository } from '@/Domain/Shared/mod.ts';
import type { Suggestion, SuggestionId } from './Suggestion.ts';

export interface SuggestionRepository extends Repository<Suggestion, SuggestionId> {}
