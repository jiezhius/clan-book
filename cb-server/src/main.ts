import { buildApp } from './app.ts';
import { config, LOCAL } from './config.ts';
import { pool } from './repositories/db.ts';

const app = buildApp();
if (LOCAL) (await import('./routes/dev.ts')).addDev(app); // 本机才有的假接口，正式环境根本不加载
await app.listen({ port: config.port, host: config.host });
console.log(`cb-server 开好了：http://${config.host}:${config.port}`);
// 发新版、缩容时，平台先发这个信号：不再接新的，手上的做完再退
process.once('SIGTERM', async () => { await app.close(); await pool.end(); process.exit(0); });
