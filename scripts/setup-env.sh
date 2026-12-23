#!/bin/sh
# Creates .env from .env.example with random secrets. Never overwrites a .env.
set -eu
cd "$(dirname "$0")/.."

random_hex() {
  od -An -N32 -tx1 /dev/urandom | tr -d ' \n'
}

if [ ! -f .env ]; then
  umask 077 # the file is readable by its owner only
  while IFS= read -r line || [ -n "$line" ]; do
    case $line in
      *=change_me) printf '%s=%s\n' "${line%%=*}" "$(random_hex)" ;;
      *) printf '%s\n' "$line" ;;
    esac
  done < .env.example > .env
  echo "Created .env with random local secrets."
  exit 0
fi

# After a `git pull`, .env.example may contain variables this .env lacks.
missing=0
for name in $(sed -n 's/^\([A-Z0-9_]*\)=.*/\1/p' .env.example); do
  if ! grep -q "^$name=" .env; then
    echo "Missing in your .env (see .env.example): $name" >&2
    missing=1
  fi
done
exit "$missing"
