import { readdirSync } from "fs";
import { Express } from "express";
import SocketAdapter from "../services/socketAdapter";

const PATH_ROUTES = __dirname;

type RouteRegistrar = (app: Express, socketAdapter: SocketAdapter) => void;

async function configureExpressRoutes(app: Express, socketAdapter: SocketAdapter): Promise<void> {
  const routeDirs = readdirSync(PATH_ROUTES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const loadedModules = await Promise.all(
    routeDirs.map(async (dir) => {
      const modulePath = `./${dir}/${dir}.route`;
      const routerModule = (await import(modulePath)) as { default?: RouteRegistrar };
      if (typeof routerModule.default !== "function") {
        throw new Error(`Route module "${modulePath}" does not export a default registration function.`);
      }
      return { register: routerModule.default };
    })
  );

  for (const { register } of loadedModules) {
    register(app, socketAdapter);
  }
}

export default configureExpressRoutes;