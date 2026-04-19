"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new common_1.Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const isHttp = exception instanceof common_1.HttpException;
        const status = isHttp
            ? exception.getStatus()
            : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        const exceptionResponse = isHttp ? exception.getResponse() : null;
        const message = this.resolveMessage(exceptionResponse);
        const payload = {
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            statusCode: status,
            message,
        };
        if (status >= 500) {
            const stack = exception instanceof Error ? exception.stack : undefined;
            this.logger.error(`${request.method} ${request.url} -> ${status} ${message}`, stack);
        }
        else {
            this.logger.warn(`${request.method} ${request.url} -> ${status} ${message}`);
        }
        response.status(status).json(payload);
    }
    resolveMessage(exceptionResponse) {
        if (!exceptionResponse)
            return 'Internal server error';
        if (typeof exceptionResponse === 'string')
            return exceptionResponse;
        if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
            const candidate = exceptionResponse.message;
            if (Array.isArray(candidate)) {
                return candidate.map((item) => String(item)).join(', ');
            }
            if (typeof candidate === 'string') {
                return candidate;
            }
        }
        return 'Request failed';
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map