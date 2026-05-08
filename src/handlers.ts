import type { Request, Response } from "express";
import { config } from "./config.js";
import { createChirp, getAllChirps, getChirpById } from "./db/queries/chirp.js";
import { createUser, deleteUsers } from "./db/queries/user.js";
import { BadRequestError, ForbiddenError, NotFoundError } from "./errors.js";

export async function handlerValidateChirp(req: Request, res: Response) {}

export async function handlerCreateUser(req: Request, res: Response) {
	const params: { email: string } = req.body;

	if (!params.email) {
		throw new BadRequestError("Email field cannot be empty");
	}

	const result = await createUser({
		email: params.email,
	});

	res.status(201).send(result);
}

export async function handlerCreateChirp(req: Request, res: Response) {
	const profaneWords = ["kerfuffle", "sharbert", "fornax"];
	const params: { body: string; userId: string } = req.body;

	if (!params.userId) {
		throw new BadRequestError("User Id cannot be empty");
	}

	if (params.body.length > 140) {
		throw new BadRequestError("Chirp is too long. Max length is 140");
	}

	const cleanedBody = params.body
		.split(" ")
		.map((word) =>
			profaneWords.includes(word.toLocaleLowerCase()) ? "****" : word,
		)
		.join(" ");

	const resp = await createChirp({ body: cleanedBody, userId: params.userId });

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
