// Configures and registers all Web API related services, including the server, routes, and middleware.
import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from '@/Infrastructure/Shared/mod.ts';
import { Module } from '@/Main/Modules/Shared/mod.ts';
import {
    CorsRulesMiddleware,
    GlobalExceptionHandlerMiddleware,
    HealthCheckMiddleware,
    SwaggerUiMiddleware,
    WebApiRoutes,
} from '@/Infrastructure/WebApi/mod.ts';
import { OakServices, OakWebServer } from '@/Infrastructure/WebApi/Shared/mod.ts';

import { WebApiControllerFactory } from './WebApiControllerFactory.ts';

export class WebApi implements Module {
    add(serviceCollection: ServiceCollection, config: Config): void {
        const middlewares = [
            CorsRulesMiddleware.Add(),
            GlobalExceptionHandlerMiddleware.Add(),
            HealthCheckMiddleware.Add(),
        ];

        if (!config.isProduction()) {
            middlewares.push(SwaggerUiMiddleware.Add());
        }

        OakServices
            .add(serviceCollection, config, new WebApiRoutes())
            .addMiddleware(serviceCollection, middlewares);

        serviceCollection.addScoped(
            'WebApiControllerFactory',
            (serviceProvider: ServiceProvider) => {
                return Promise.resolve(new WebApiControllerFactory(serviceProvider));
            },
        );
    }

    async use(serviceProvider: ServiceProvider): Promise<void> {
        const webServer: OakWebServer =
            (await serviceProvider.getService<OakWebServer>('webserver'))
                .getOrThrow('Web server not found');

        webServer.run();
    }

    static create(): Module {
        return new WebApi();
    }
}
