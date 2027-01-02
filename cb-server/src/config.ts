// 配置全从环境变量来，密码、密钥不进仓库。CB_ENV=local 是本机开发：用本机的库、假的微信接口；不写就当正式环境
const env = process.env;
export const LOCAL = env.CB_ENV === 'local';
const need = (k: string, local: string) => { const v = env[k] ?? (LOCAL ? local : undefined); if (v === undefined) throw new Error(`缺环境变量 ${k}`); return v; };

export const config = {
  port: Number(env.PORT ?? (LOCAL ? 8787 : 80)),
  host: LOCAL ? '127.0.0.1' : '0.0.0.0', // 本机只听本机
  db: {
    host: need('DB_HOST', '127.0.0.1'), port: Number(env.DB_PORT ?? 3306),
    user: need('DB_USER', 'root'), password: need('DB_PASSWORD', ''), database: need('DB_NAME', 'clan_book'),
  },
  notice: need('IMAGE_NOTICE_URL', 'http://127.0.0.1:8787/dev/files/notice.png'), // 违规提示图，上线前传到对象存储，把网址填进来
};
