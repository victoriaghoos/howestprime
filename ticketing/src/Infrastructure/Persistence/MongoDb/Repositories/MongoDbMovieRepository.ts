// Implements the MovieRepository port for MongoDB persistence.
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

    // keep a reference to the mapper so we can reconstitute documents
    private readonly _mapper: MovieDocumentMapper;

    constructor(
        client: MongoDbClient,
        mapper: MovieDocumentMapper,
    ) {
        super(client, mapper, MongoDbMovieRepository.collectionName);
        this._mapper = mapper;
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

        // If we have a string internal id, try to use it; if it's not a valid UUID
        // (e.g. external v7 id accidentally stored as _id), avoid calling MovieId.create
        // which would parse and throw. In that case reconstitute directly from the
        // document using the mapper.
        if (internalId.trim().length > 0) {
            try {
                return await super.byId(MovieId.create(internalId));
            } catch (_e) {
                // fallthrough and reconstitute from raw document below
            }
        }

        // Safely reconstitute without forcing internal id parsing
        const movie = this._mapper.reconstitute(document.value as Document) as Movie;
        // ensure the Optional is typed as Optional<Movie>
        return Optional.of<Movie>(movie) as Optional<Movie>;
    }
}