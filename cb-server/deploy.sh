#!/bin/bash
# 从本机把 cb-server 发到云托管，直接上线。用法：npm run deploy -- "这一版改了什么"；先 wxcloud login
# 环境编号、数据库密码这些都读 cloud.local.json（不进仓库），每次连同代码一起发上去
set -euo pipefail
cd "$(dirname "$0")"
c=cloud.local.json; env=$(jq -r .env $c); vars=$(jq -c '{DB_HOST,DB_PORT,DB_USER,DB_PASSWORD,DB_NAME,IMAGE_NOTICE_URL}' $c)
jq -e 'all(.[]; . != null and . != "")' <<<"$vars" >/dev/null || { echo "$c 里有没填的"; exit 1; }
# 只拷要用的几样，不在这个目录里直接打包：命令行认 .dockerignore 的规则跟 docker 不一样，会把密码文件也传上去
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
cp Dockerfile package.json package-lock.json "$d"; cp -R src "$d/src"; rm "$d/src/routes/dev.ts"
cd "$d"; [ "${DRY:-}" ] && { find . -type f | sort; exit; }
wxcloud run:deploy . --envId="$env" --serviceName=cb-server --targetDir=. --dockerfile=Dockerfile --containerPort=80 --releaseType=FULL --noConfirm --remark="${1:-$(TZ=Asia/Shanghai date +%y.%-m.%-d)}" --envParamsJson="$vars" 2>&1 | sed -E 's/("DB_PASSWORD":")[^"]*/\1***/g'
