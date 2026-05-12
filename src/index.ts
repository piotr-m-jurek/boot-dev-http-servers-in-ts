import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";
import { config } from "./config.js";
import {
	BadRequestError,
	ForbiddenError,
	NotFoundError,
	UnauthorizedError,
} from "./errors.js";
import {
	handlerCreateChirp,
	handlerCreateUser,
	handlerDeleteChirpById,
	handlerGetAllChirps,
	handlerGetChirpById,
	handlerHealthz,
	handlerLogin,
	handlerMetrics,
	handlerRefresh,
	handlerReset,
	handlerRevoke,
	handlerUpgradeUser,
	handleUpdateUser,
} from "./handlers.js";

const app = express();
const port = 8080;

app.use(express.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express.json());

app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

app.post("/admin/reset", (req, res, next) =>
	Promise.resolve(handlerReset(req, res)).catch(next),
);

app.get("/admin/metrics", handlerMetrics);

// =============
// ==== API ====
// =============

app.post("/api/login", (req, res, next) =>
	Promise.resolve(handlerLogin(req, res)).catch(next),
);

app.post("/api/refresh", (req, res, next) =>
	Promise.resolve(handlerRefresh(req, res)).catch(next),
);

app.post("/api/revoke", (req, res, next) =>
	Promise.resolve(handlerRevoke(req, res)).catch(next),
);

app.post("/api/users", (req, res, next) =>
	Promise.resolve(handlerCreateUser(req, res)).catch(next),
);

app.put("/api/users", (req, res, next) =>
	Promise.resolve(handleUpdateUser(req, res)).catch(next),
);

app.get("/api/chirps", (req, res, next) =>
	Promise.resolve(handlerGetAllChirps(req, res)).catch(next),
);

app.post("/api/chirps", (req, res, next) =>
	Promise.resolve(handlerCreateChirp(req, res)).catch(next),
);

app.get("/api/chirps/:chirpId", (req, res, next) =>
	Promise.resolve(handlerGetChirpById(req, res)).catch(next),
);

app.delete("/api/chirps/:chirpId", (req, res, next) =>
	Promise.resolve(handlerDeleteChirpById(req, res)).catch(next),
);

// ==================
// ==== WEBHOOKS ====
// ==================

// POST /api/polka/webhooks
app.post("/api/polka/webhooks", (req, res, next) =>
	Promise.resolve(handlerUpgradeUser(req, res)).catch(next),
);

// =============
// ==== APP ====
// =============

app.get("/api/healthz", handlerHealthz);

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

function middlewareMetricsInc(
	_req: Request,
	_res: Response,
	next: NextFunction,
) {
	config.fileserverHits += 1;
	next();
}

function errorHandler(
	err: Error,
	_req: Request,
	res: Response,
	_next: NextFunction,
) {
	if (err instanceof BadRequestError) {
		res.status(400).json({ error: err.message });
	} else if (err instanceof UnauthorizedError) {
		res.status(401).json({ error: err.message });
	} else if (err instanceof ForbiddenError) {
		res.status(403).json({ error: err.message });
	} else if (err instanceof NotFoundError) {
		res.status(404).json({ error: err.message });
	} else {
		console.error("Uh oh, spaghetti-o", err);
		res.status(500).json({ error: "Something went wrong on our end" });
	}
}
