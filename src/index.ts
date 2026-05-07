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

app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

app.get("/metrics", (_req, res) => {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");
	res.send(`Hits: ${config.fileserverHits}`);
});

app.get("/reset", (_req, res) => {
	config.fileserverHits = 0;
	res.sendStatus(200);
});

app.listen(port, () => {
	console.log(`Server is running at http://localhost:${port}`);
});

app.get("/healthz", (_req, res) => {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");

	res.send("OK");
});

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
