import { buildApp } from './app.ts';
import { config, LOCAL } from './config.ts';

const app = buildApp();
if (LOCAL) (await import('./routes/dev.ts')).addDev(app); // 本机才有的假接口，正式环境根本不加载
await app.listen({ port: config.port, host: config.host });
console.log(`cb-server 开好了：http://${config.host}:${config.port}`);
