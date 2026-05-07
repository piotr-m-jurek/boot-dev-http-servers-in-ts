import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";
import { config } from "./config";
import { BadRequestError } from "./errors";

const app = express();
const port = 8080;

app.use(express.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express.json());

app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

app.post("/admin/reset", (_req, res) => {
	config.fileserverHits = 0;
	res.sendStatus(200);
});

app.get("/admin/metrics", (_req, res) => {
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
});

// ==== API ====

app.post("/api/validate_chirp", (req, res, next) =>
	Promise.resolve(handlerValidateChirp(req, res)).catch(next),
);

// ==== APP ====

app.get("/api/healthz", (_req, res) => {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");

	res.send("OK");
});

app.use(errorHandler);
app.listen(port, () => {
	console.log(`Server is running at http://localhost:${port}`);
});

// =====================
// ==== MIDDLEWARES ====
// =====================

function middlewareLogResponses(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	res.on("finish", () => {
		const { statusCode } = res;
		if (statusCode !== 200) {
			const { method, url } = req;
			console.log(`[NON-OK] ${method} ${url} - Status: ${statusCode}`);
		}
	});
	next();
}

function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
	config.fileserverHits += 1;
	next();
}

async function handlerValidateChirp(req: Request, res: Response) {
	const profaneWords = ["kerfuffle", "sharbert", "fornax"];
	const params: { body: string } = req.body;

	if (params.body.length > 140) {
		throw new BadRequestError("Chirp is too long. Max length is 140");
	}

	const cleanedBody = params.body
		.split(" ")
		.map((word) =>
			profaneWords.includes(word.toLocaleLowerCase()) ? "****" : word,
		)
		.join(" ");

	res
		.set("Content-Type", "application/json")
		.status(200)
		.send(JSON.stringify({ cleanedBody }));
}

function errorHandler(
	err: Error,
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (err instanceof BadRequestError) {
		res.status(400).json({ error: err.message });
		return;
	}

	console.error("Uh oh, spaghetti-o", err);
	res.status(500).json({ error: "Something went wrong on our end" });
}
