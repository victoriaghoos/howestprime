// Defines the port for intercepting unit of work operations.
export interface UnitOfWorkInterceptor {
    pre(): Promise<void>;

    post(): Promise<void>;
}
