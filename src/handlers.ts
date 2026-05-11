import type { Request, Response } from "express";
import {
	checkPasswordHash,
	getBearerToken,
	hashPassword,
	makeJWT,
	makeRefreshToken,
	validateJWT,
} from "./auth.js";
import { config } from "./config.js";
import {
	createChirp,
	deleteChirpById,
	getAllChirps,
	getChirpById,
} from "./db/queries/chirp.js";
import {
	createRefreshToken,
	getRefreshToken,
	revokeRefreshToken,
} from "./db/queries/refresh-token.js";
import {
	createUser,
	deleteUsers,
	getUserByEmail,
	getUserFromRefreshToken,
	updateUser,
} from "./db/queries/user.js";
import {
	BadRequestError,
	ForbiddenError,
	NotFoundError,
	UnauthorizedError,
} from "./errors.js";
import type { NewUser } from "./schema.js";

const oneHourInSeconds = 60 * 60;
const sixtyDaysInSecods = 60 * 24 * 60 * 60;

type SafeCreateUserResponse = Omit<NewUser, "hashedPassword">;
type SafeLoginUserResponse = Omit<NewUser, "hashedPassword"> & {
	token: string;
	refreshToken: string;
};

export async function handlerLogin(req: Request, res: Response) {
	const params: { password: string; email: string } = req.body;
	if (!params.email) {
		throw new BadRequestError("Email field cannot be empty");
	}

	if (!params.password) {
		throw new BadRequestError("Password field cannot be empty");
	}

	const dbUser = await getUserByEmail(params.email);
	if (!dbUser) {
		throw new BadRequestError("Could not find user in DB");
	}

	if (!(await checkPasswordHash(params.password, dbUser.hashedPassword))) {
		throw new UnauthorizedError();
	}

	const accessToken = makeJWT(dbUser.id, oneHourInSeconds, config.authToken);
	const refreshToken = makeRefreshToken();
	const storedRefreshToken = await createRefreshToken({
		userId: dbUser.id,
		token: refreshToken,
		expiresAt: new Date(Date.now() + sixtyDaysInSecods),
	});

	res.status(200).send({
		email: dbUser.email,
		createdAt: dbUser.createdAt,
		id: dbUser.id,
		updatedAt: dbUser.updatedAt,
		token: accessToken,
		refreshToken: storedRefreshToken.token,
	} satisfies SafeLoginUserResponse);
}

export async function handlerRefresh(req: Request, res: Response) {
	const reqRefreshToken = getBearerToken(req);
	const storedToken = await getRefreshToken(reqRefreshToken);
	if (!storedToken) {
		throw new ForbiddenError("No refresh token stored in the DB");
	}

	if (storedToken.revokedAt !== null) {
		throw new UnauthorizedError("Refresh token has already been revoked");
	}
	const user = await getUserFromRefreshToken(storedToken);

	if (!user) {
		throw new UnauthorizedError("No user in the DB with this refresh token");
	}
	const newAccessToken = makeJWT(user?.id, oneHourInSeconds, config.authToken);

	res.send({ token: newAccessToken });
}

export async function handlerRevoke(req: Request, res: Response) {
	const reqRefreshToken = getBearerToken(req);
	await revokeRefreshToken(reqRefreshToken);
	res.status(204).send();
}

export async function handlerCreateUser(req: Request, res: Response) {
	const params: { email: string; password: string } = req.body;

	if (!params.email) {
		throw new BadRequestError("Email field cannot be empty");
	}

	if (!params.password) {
		throw new BadRequestError("Password field cannot be empty");
	}

	const result = await createUser({
		email: params.email,
		hashedPassword: await hashPassword(params.password),
	});

	res.status(201).send({
		email: result.email,
		createdAt: result.createdAt,
		id: result.id,
		updatedAt: result.updatedAt,
	} satisfies SafeCreateUserResponse);
}

export async function handleUpdateUser(req: Request, res: Response) {
	const params: { email?: string; password?: string } = req.body;

	const token = getBearerToken(req);

	const payload = {
		...(params.email && { email: params.email }),
		...(params.password && { password: await hashPassword(params.password) }),
	};

	const userId = await Promise.try(() =>
		validateJWT(token, config.authToken),
	).catch(() => {
		throw new UnauthorizedError("Token validation failed");
	});

	const user = await updateUser(userId, payload);
	if (!user) {
		throw new Error(
			"This should not happen. DB doesn't have the user to update, but had the access token",
		);
	}

	res.status(200).send({
		email: user.email,
		id: user.id,
		createdAt: user.createdAt,
		updatedAt: user.updatedAt,
	} satisfies SafeCreateUserResponse);
}

export async function handlerCreateChirp(req: Request, res: Response) {
	const profaneWords = ["kerfuffle", "sharbert", "fornax"];
	const params: { body: string; userId: string } = req.body;

	const token = getBearerToken(req);
	const userId = await Promise.try(() =>
		validateJWT(token, config.authToken),
	).catch(() => {
		throw new UnauthorizedError("Token validation failed");
	});

	if (params.body.length > 140) {
		throw new BadRequestError("Chirp is too long. Max length is 140");
	}

	const cleanedBody = params.body
		.split(" ")
		.map((word) =>
			profaneWords.includes(word.toLocaleLowerCase()) ? "****" : word,
		)
		.join(" ");

	const resp = await createChirp({ body: cleanedBody, userId });

	res.status(201).send(resp);
}

export async function handlerGetAllChirps(_req: Request, res: Response) {
	const result = await getAllChirps();
	res.send(result);
}

export async function handlerGetChirpById(req: Request, res: Response) {
	const { chirpId } = req.params as { chirpId: string };
	if (!chirpId) {
		throw new NotFoundError("missing id");
	}
	const result = await getChirpById(chirpId);

	if (!result) {
		throw new NotFoundError(`couldn't find chirp with id ${chirpId}`);
	}
	res.send(result);
}

export async function handlerDeleteChirpById(req: Request, res: Response) {
	const { chirpId } = req.params as { chirpId: string };

	const token = getBearerToken(req);
	const userId = await Promise.try(() =>
		validateJWT(token, config.authToken),
	).catch(() => {
		throw new UnauthorizedError("only users can do that");
	});

	if (!chirpId) {
		throw new NotFoundError("missing id");
	}

	const chirp = await getChirpById(chirpId);

	if (!chirp) {
		throw new NotFoundError(`Missing chirp with id ${chirpId}`);
	}

	if (chirp.userId !== userId) {
		throw new ForbiddenError("only users can do that");
	}

	const result = await deleteChirpById(chirpId);
	if (result === null) {
		throw new NotFoundError("missing id");
	}

	res.status(204).send();
}

export function handlerHealthz(_req: Request, res: Response) {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");

	res.send("OK");
}

export async function handlerReset(_req: Request, res: Response) {
	if (config.platform !== "dev") {
		throw new ForbiddenError(
			"Cannot perform this dangerous operation outside of dev environment",
		);
	}
	config.fileserverHits = 0;

	await deleteUsers();

	res.sendStatus(200);
}

export function handlerMetrics(_req: Request, res: Response) {
	res.set("Content-Type", "text/html");
	res.set("charset", "utf-8");
	res.send(`
    <html>
      <body>
        <h1>Welcome, Chirpy Admin</h1>
        <p>Chirpy has been visited ${config.fileserverHits} times!</p>
      </body>
    </html>
    `);
}
