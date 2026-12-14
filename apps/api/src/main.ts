import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { openDB } from "./db.js";
import { createModels } from "./models/index.js";

const config = loadConfig();
const pool = await openDB(config.db);
console.log("database conneciton pool established");

const app = createApp(config, createModels(pool));

app.listen(config.port, () => {
    console.log(`starting ${config.env} server on :${config.port}`)
})
