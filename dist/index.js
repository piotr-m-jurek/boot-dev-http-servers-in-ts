"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = require("./config");
const errors_1 = require("./errors");
const app = (0, express_1.default)();
const port = 8080;
app.use(express_1.default.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express_1.default.json());
app.use("/app", middlewareMetricsInc);
app.use("/app", express_1.default.static("./src/app"));
app.post("/admin/reset", (_req, res) => {
    config_1.config.fileserverHits = 0;
    res.sendStatus(200);
});
app.get("/admin/metrics", (_req, res) => {
    res.set("Content-Type", "text/html");
    res.set("charset", "utf-8");
    res.send(`
    <html>
      <body>
        <h1>Welcome, Chirpy Admin</h1>
        <p>Chirpy has been visited ${config_1.config.fileserverHits} times!</p>
      </body>
    </html>
    `);
});
// ==== API ====
app.post("/api/validate_chirp", (req, res, next) => Promise.resolve(handlerValidateChirp(req, res)).catch(next));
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
function middlewareLogResponses(req, res, next) {
    res.on("finish", () => {
        const { statusCode } = res;
        if (statusCode !== 200) {
            const { method, url } = req;
            console.log(`[NON-OK] ${method} ${url} - Status: ${statusCode}`);
        }
    });
    next();
}
function middlewareMetricsInc(req, res, next) {
    config_1.config.fileserverHits += 1;
    next();
}
async function handlerValidateChirp(req, res) {
    const profaneWords = ["kerfuffle", "sharbert", "fornax"];
    const params = req.body;
    if (params.body.length > 140) {
        throw new errors_1.BadRequestError("Chirp is too long. Max length is 140");
    }
    const cleanedBody = params.body
        .split(" ")
        .map((word) => profaneWords.includes(word.toLocaleLowerCase()) ? "****" : word)
        .join(" ");
    res
        .set("Content-Type", "application/json")
        .status(200)
        .send(JSON.stringify({ cleanedBody }));
}
function errorHandler(err, req, res, next) {
    if (err instanceof errors_1.BadRequestError) {
        res.status(400).json({ error: err.message });
        return;
    }
    console.error("Uh oh, spaghetti-o", err);
    res.status(500).json({ error: "Something went wrong on our end" });
}
