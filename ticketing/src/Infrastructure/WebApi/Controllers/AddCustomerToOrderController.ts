// Implements the WebApiController port to handle adding a customer to an order.
import type { RouterContext } from '@oak/oak';
import type { UseCase } from '@/Application/Ports/mod.ts';
import type { AddCustomerToOrderInput } from '@/Application/Ticketing/Orders/mod.ts';
import type { WebApiController } from '@/Infrastructure/WebApi/Shared/mod.ts';

export class AddCustomerToOrderController implements WebApiController {
    private readonly _useCase: UseCase<AddCustomerToOrderInput, void>;

    constructor(useCase: UseCase<AddCustomerToOrderInput, void>) {
        this._useCase = useCase;
    }

    async handle(ctx: RouterContext<string>): Promise<void> {
        // haal orderId uit de URL parameters
        const orderId = ctx.params.orderId;
        
        if (!orderId) {
            ctx.throw(400, "OrderId is required in the URL path.");
        }

        // haal data uit JSON body
        const body = await ctx.request.body.json();

        // bouw input voor use case
        const input: AddCustomerToOrderInput = {
            orderId: orderId,
            salutation: body.salutation,
            firstName: body.firstName,
            lastName: body.lastName,
            email: body.email,
            agreeToTerms: body.agreeToTerms,
        };

        await this._useCase.execute(input);

        ctx.response.status = 201;
        ctx.response.headers.set('Location', `/api/orders/${orderId}`);
        ctx.response.body = null; 
    }
}