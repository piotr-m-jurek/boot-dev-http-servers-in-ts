import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";
import { config } from "./config";

const app = express();
const port = 8080;

app.use(express.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express.json());

app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

app.listen(port, () => {
	console.log(`Server is running at http://localhost:${port}`);
});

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

app.post("/api/validate_chirp", (req, res) => {
	const profaneWords = ["kerfuffle", "sharbert", "fornax"];
	const params: { body: string } = req.body;

	if (params.body.length > 140) {
		res
			.set("Content-Type", "application/json")
			.status(400)
			.send(JSON.stringify({ error: "Chirp is too long" }));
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
});

// ==== APP ====

app.get("/api/healthz", (_req, res) => {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");

	res.send("OK");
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
