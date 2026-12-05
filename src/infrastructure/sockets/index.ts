import { readdirSync } from "fs";
import SocketAdapter from "../services/socketAdapter";

const PATH_SOCKETS = __dirname;

type SocketRegistrar = (socketAdapter: SocketAdapter) => void;

async function configureSocketsEvents(socketAdapter: SocketAdapter): Promise<void> {
  const socketDirs = readdirSync(PATH_SOCKETS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const loadedModules = await Promise.all(
    socketDirs.map(async (dir) => {
      const modulePath = `./${dir}/${dir}.socket`;
      const socketModule = (await import(modulePath)) as { default?: SocketRegistrar };
      if (typeof socketModule.default !== "function") {
        throw new Error(`Socket module "${modulePath}" does not export a default registration function.`);
      }
      return { register: socketModule.default };
    })
  );

  for (const { register } of loadedModules) {
    register(socketAdapter);
  }
}

export default configureSocketsEvents;