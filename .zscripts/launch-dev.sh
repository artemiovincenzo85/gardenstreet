#!/bin/bash
cd /home/z/my-project
nohup setsid bun run dev </dev/null >/dev/null 2>&1 &
exit 0
