// seat VO representing seat number and visitor type within an order.
import { ValueObject } from "../../../Shared/mod.ts";
import type { VisitorType } from "./VisitorType.ts";
import { InvalidSeatNumberException } from "../OrderExceptions.ts";

export class Seat extends ValueObject {
    private readonly _seatNumber: number;
    private readonly _visitorType: VisitorType;

    private constructor(seatNumber: number, visitorType: VisitorType) {
        super();
        this._seatNumber = seatNumber;
        this._visitorType = visitorType;
    }

    static create(seatNumber: number, visitorType: VisitorType): Seat {
        const seat = new Seat(seatNumber, visitorType);
        seat.validate();
        return seat;
    }

    protected validate(): void {
        if (!Number.isInteger(this._seatNumber) || this._seatNumber <= 0) {
            throw new InvalidSeatNumberException(this._seatNumber);
        }
    }

    get seatNumber(): number {
        return this._seatNumber;
    }

    get visitorType(): VisitorType {
        return this._visitorType;
    }

    isStandard(): boolean {
        return this._visitorType === 'standard'; 
    }

    isDiscounted(): boolean {
        return this._visitorType === 'discounted'; 
    }

    equals(other: ValueObject): boolean {
        if (!(other instanceof Seat)) {
            return false;
        }
        return this._seatNumber === other._seatNumber && 
               this._visitorType === other._visitorType;
    }
}