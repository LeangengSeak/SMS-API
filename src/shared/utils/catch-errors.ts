import { HTTPSTATUS } from "../../config/http-config";
import { ErrorCode } from "../enums/error-code.enum";
import { AppError } from "./app-error";

export class NotFoundException extends AppError {
    constructor(message = "Resource not found", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.NOT_FOUND, errorCode || ErrorCode.RESOURCE_NOT_FOUND);
    }
}

export class BadRequestException extends AppError {
    constructor(message = "Bad request", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.BAD_REQUEST, errorCode);
    }
}

export class UnauthorizedException extends AppError {
    constructor(message = "Unauthorized", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.UNAUTHORIZED, errorCode);
    }
}

export class InternalServerException extends AppError {
    constructor(message = "Internal server error", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.INTERNAL_SERVER_ERROR, errorCode || ErrorCode.INTERNAL_SERVER_ERROR);
    }
}

export class HttpException extends AppError {
    constructor(message: string, statusCode: number, errorCode?: ErrorCode){
        super(message, statusCode, errorCode);
    }
}

export class ForbiddenException extends AppError {
    constructor(message = "Forbidden", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.FORBIDDEN, errorCode);
    }
}

export class TooManyRequestsException extends AppError {
    constructor(message = "Too many requests", errorCode?: ErrorCode){
        super(message, HTTPSTATUS.TOO_MANY_REQUESTS, errorCode);
    }
}