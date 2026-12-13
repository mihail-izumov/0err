// Node 24 на macOS роняет fetch к localhost: setTypeOfService отвечает EINVAL.
// Подключается через NODE_OPTIONS=--import, запись.mjs при этом не меняется.
import net from 'node:net';

const orig = net.Socket.prototype.setTypeOfService;
net.Socket.prototype.setTypeOfService = function (tos) {
  try {
    return orig.call(this, tos);
  } catch (err) {
    if (err && err.code === 'EINVAL') return undefined;
    throw err;
  }
};
