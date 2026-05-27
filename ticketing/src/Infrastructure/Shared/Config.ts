// Provides access to environment variables.
export class Config {
    private readonly _environmentVariables: Deno.Env;

    static create(): Config {
        return new Config();
    }

    private constructor() {
        this._environmentVariables = Deno.env;
    }

    public get(key: string, defaultValue: string = ''): string {
        return this._environmentVariables.get(key) ?? defaultValue;
    }
    
    public isProduction(): boolean {
        const env = (
            this.get('ENVIRONMENT') || this.get('NODE_ENV') || this.get('APP_ENV')
        ).toString();

        return env.toLowerCase() === 'production' || env.toLowerCase() === 'prod';
    }
}
