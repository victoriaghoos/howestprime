// Defines the port for intercepting unit of work operations.
// pre(): A hook intended to run just before the transaction is committed. 
// post(): A hook executed ONLY after the database transaction successfully commits.
export interface UnitOfWorkInterceptor {
    pre(): Promise<void>;

    post(): Promise<void>;
}
