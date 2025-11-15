#!/bin/bash
set -euo pipefail
cd /srv/vagazzone

# garantir que exista um repositório (se não houver, aborta com mensagem)
if [ ! -d .git ]; then
  echo "Nenhum repositório git em /srv/vagazzone. Clone seu repositório antes de usar este script."
  exit 1
fi

# atualizar código
git fetch --all
git reset --hard origin/main

# pull images e rebuild
docker compose pull --ignore-pull-failures || true
docker compose up -d --build

echo "Deploy concluído em \$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
