import {createServer} from "node:http";

const server = createServer((req, res) => {
    if(req.method === "GET" && req.url === "/v1/healthcheck") {
        res.writeHead(200, {"content-type": "application/json"});
        res.end(JSON.stringify({status: "available"}));
        return;
    }
    res.writeHead(404, {"content-type": "application/json"});
    res.end(JSON.stringify({error: 'not found'}));
})

server.listen(4000, () => console.log("raw server on :4000"));