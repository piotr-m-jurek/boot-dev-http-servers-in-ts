"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundError = exports.ForbiddenError = exports.UnauthorizedError = exports.BadRequestError = void 0;
class BadRequestError extends Error {
}
exports.BadRequestError = BadRequestError;
class UnauthorizedError extends Error {
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends Error {
}
exports.ForbiddenError = ForbiddenError;
class NotFoundError extends Error {
}
exports.NotFoundError = NotFoundError;
