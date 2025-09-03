import express from "express"
import { router as crudRouter } from "./routes/crud.route.js"


const server = express();
const port = process.env.PORT || 3434;

server.use(express.json())
server.use((req, res, next) => {
    console.log(`got req: url: ${req.url}, method: ${req.method}`);
    next()
})
server.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

server.use("/api", crudRouter)

server.listen(port, () => {
    console.log(`server listening on port: ${port} `);
})

