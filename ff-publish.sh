#!/bin/bash
# FocusFlow publish helper - sets TMPDIR properly for bun
cd /home/team/shared/site
mkdir -p /home/team/shared/.bun-cache /home/team/shared/.tmp
BUN_INSTALL_CACHE_DIR=/home/team/shared/.bun-cache TMPDIR=/home/team/shared/.tmp bun run publish "$@"