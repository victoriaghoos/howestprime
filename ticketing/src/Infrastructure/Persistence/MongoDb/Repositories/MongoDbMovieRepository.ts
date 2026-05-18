import { Optional } from '@domaincrafters/std';
import type { Document } from '@mongodb';
import type { MovieRepository } from '@/Domain/Ticketing/Movies/mod.ts';
import { Movie, MovieId } from '@/Domain/Ticketing/Movies/mod.ts';
import {
    MongoDbClient,
    MongoDbRepository,
} from '@/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { MovieDocumentMapper } from './Mappers/MovieDocumentMapper.ts';

export class MongoDbMovieRepository extends MongoDbRepository<Movie, MovieId>
    implements MovieRepository {
    static override readonly collectionName: string = 'movies';

    constructor(
        client: MongoDbClient,
        mapper: MovieDocumentMapper,
    ) {
        super(client, mapper, MongoDbMovieRepository.collectionName);
    }

    override get entityName(): string {
        return Movie.name;
    }

    async byExternalMovieId(externalMovieId: string): Promise<Optional<Movie>> {
        const document = await this._dbClient.findDocument(
            { externalMovieId } as unknown as Document,
            MongoDbMovieRepository.collectionName,
        );

        if (!document.isPresent) {
            return Optional.empty<Movie>();
        }

        const rawDocument = document.value as Record<string, unknown>;
        const internalId = typeof rawDocument._id === 'string'
            ? rawDocument._id
            : typeof rawDocument.id === 'string'
                ? rawDocument.id
                : '';

        if (internalId.trim().length === 0) {
            return Optional.empty<Movie>();
        }

        return await super.byId(MovieId.create(internalId));
    }
}