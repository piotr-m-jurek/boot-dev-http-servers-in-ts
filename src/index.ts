import express from "express";

const app = express();
const port = 8080;

app.use(express.static("./src/app"));
app.use("/app", express.static("./src/app"));

app.listen(port, () => {
	console.log(`Server is running at http://localhost:${port}`);
});

app.get("/healthz", (req, res) => {
	res.set("Content-Type", "text/plain");
	res.set("charset", "utf-8");

	res.send("OK");
});
