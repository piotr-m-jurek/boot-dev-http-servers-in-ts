"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = require("./config");
const app = (0, express_1.default)();
const port = 8080;
app.use(express_1.default.static("./src/app"));
app.use(middlewareLogResponses);
app.use("/app", middlewareMetricsInc);
app.use("/app", express_1.default.static("./src/app"));
app.get("/metrics", (_req, res) => {
    res.set("Content-Type", "text/plain");
    res.set("charset", "utf-8");
    res.send(`Hits: ${config_1.config.fileserverHits}`);
});
app.get("/reset", (_req, res) => {
    config_1.config.fileserverHits = 0;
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
