import { createServer } from "node:http";
import { CanvasError, createCanvas, joinSession } from "@microsoft/copilot-sdk/extension";
import declaration from "./extension.json" with { type: "json" };
import { readTicketList, renderTicketList, saveTicketList, validateIdentity } from "./ticket-list.mjs";

const servers = new Map();

function startServer(instance) {
  const server = createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'");

    if (request.method !== "GET" || request.url !== "/") {
      response.writeHead(request.method === "GET" ? 404 : 405, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "GET" ? "Not found" : "Method not allowed");
      return;
    }

    try {
      const record = await readTicketList(instance.identity);
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(renderTicketList(instance.identity, record));
    } catch (error) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(error instanceof CanvasError ? error.message : "Unable to load the Jira ticket list.");
    }
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject);
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close();
        reject(new CanvasError("server_failed", "Unable to start the Jira ticket canvas server."));
        return;
      }
      resolve({ server, url: `http://127.0.0.1:${address.port}/` });
    });
  });
}

const handlers = {
  set_ticket_list: async ({ input }) => {
    const record = await saveTicketList(input);
    return {
      siteUrl: record.siteUrl,
      projectKey: record.projectKey,
      ticketCount: record.tickets.length,
      updatedAt: record.updatedAt
    };
  }
};

await joinSession({
  canvases: {
    definitions: declaration.canvases.map((canvas) => createCanvas({
      ...canvas,
      actions: canvas.actions?.map((action) => ({
        ...action,
        handler: handlers[action.name]
      })),
      open: async ({ instanceId, input }) => {
        const identity = validateIdentity(input);
        await readTicketList(identity);

        let instance = servers.get(instanceId);
        if (instance) {
          instance.identity = identity;
        } else {
          instance = { identity, ...(await startServer({ identity })) };
          servers.set(instanceId, instance);
        }

        return { title: `Jira tickets: ${identity.projectKey}`, url: instance.url };
      },
      onClose: async ({ instanceId }) => {
        const instance = servers.get(instanceId);
        if (!instance) return;
        servers.delete(instanceId);
        await new Promise((resolve, reject) => {
          instance.server.close((error) => error ? reject(error) : resolve());
        });
      }
    }))
  }
});
