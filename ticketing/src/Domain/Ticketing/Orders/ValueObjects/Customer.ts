// composite VO encapsulating customer identity details used by Order aggregate.
import { ValueObject } from "../../../Shared/mod.ts";
import type { CustomerSalutation } from "./CustomerSalutation.ts";
import type { CustomerFirstName } from "./CustomerFirstName.ts";
import type { CustomerLastName } from "./CustomerLastName.ts";
import type { CustomerEmail } from "./CustomerEmail.ts";

export class Customer extends ValueObject {
    private readonly _salutation: CustomerSalutation;
    private readonly _firstname: CustomerFirstName;
    private readonly _lastname: CustomerLastName;
    private readonly _email: CustomerEmail;

    private constructor(
        salutation: CustomerSalutation, 
        firstname: CustomerFirstName, 
        lastname: CustomerLastName, 
        email: CustomerEmail
    ) {
        super();
        this._salutation = salutation;
        this._firstname = firstname;
        this._lastname = lastname;
        this._email = email;
    }

    static create(
        salutation: CustomerSalutation, 
        firstname: CustomerFirstName, 
        lastname: CustomerLastName, 
        email: CustomerEmail
    ): Customer {
        return new Customer(salutation, firstname, lastname, email);
    }

    get salutation(): CustomerSalutation { return this._salutation; }
    get firstname(): CustomerFirstName { return this._firstname; }
    get lastname(): CustomerLastName { return this._lastname; }
    get email(): CustomerEmail { return this._email; }

    equals(other: ValueObject): boolean {
        if (!(other instanceof Customer)) {
            return false;
        }
        return this._salutation.equals(other._salutation) &&
               this._firstname.equals(other._firstname) &&
               this._lastname.equals(other._lastname) &&
               this._email.equals(other._email);
    }
}