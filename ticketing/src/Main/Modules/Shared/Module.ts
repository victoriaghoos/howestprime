// Defines the contract for an application module, ensuring it can register and initialize services.
import type { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from '@/Infrastructure/Shared/mod.ts';

export interface Module {
    add(serviceCollection: ServiceCollection, config: Config): void;
    use(serviceProvider: ServiceProvider): Promise<void>;
}
