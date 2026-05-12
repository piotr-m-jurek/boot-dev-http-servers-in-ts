import crypto from "node:crypto";
import argon2 from "argon2";
import type { Request } from "express";
import jwtToken, { type JwtPayload } from "jsonwebtoken";
import { UnauthorizedError } from "./errors.js";

export async function hashPassword(password: string) {
	const hash = await argon2.hash(password);
	return hash;
}

export async function checkPasswordHash(password: string, hash: string) {
	return argon2.verify(hash, password);
}
type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function makeJWT(
	userID: string,
	expiresIn: number,
	secret: string,
): string {
	const nowInSec = Math.floor(Date.now() / 1000);
	const payload: Payload = {
		iat: nowInSec,
		exp: nowInSec + expiresIn,
		sub: userID,
		iss: "chirpy",
	};
	return jwtToken.sign(payload, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
	const payload = jwtToken.verify(tokenString, secret);
	if (!payload.sub) {
		throw new Error("missing sub in token");
	}
	if (typeof payload.sub === "function") {
		return payload.sub();
	}

	return payload.sub;
}

export function getBearerToken(req: Request) {
	const rawToken = req.get("Authorization");

	if (!rawToken) {
		throw new UnauthorizedError("Authorization header missing in request");
	}

	const [, value] = rawToken.split(" ");
	if (!value) {
		throw new UnauthorizedError("Token value missing");
	}

	return value;
}

export function makeRefreshToken() {
	return crypto.randomBytes(32).toString("hex");
}

export function getApiKey(req: Request) {
	const rawToken = req.get("Authorization");
	console.log({ rawToken });

	if (!rawToken) {
		throw new UnauthorizedError("Authorization header missing in request");
	}
	const [, value] = rawToken.split(" ");
	console.log({ value });
	if (!value) {
		throw new UnauthorizedError("Token value missing");
	}

	return value;
}
