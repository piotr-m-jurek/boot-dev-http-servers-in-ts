"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const port = 8080;
app.use(express_1.default.static("./src/app"));
app.use("/app", express_1.default.static("./src/app"));
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
app.get("/healthz", (req, res) => {
    res.set("Content-Type", "text/plain");
    res.set("charset", "utf-8");
    res.send("OK");
});
