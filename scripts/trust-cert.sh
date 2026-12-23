#!/bin/sh
# Makes this computer trust the local certificate authority created by Caddy.
set -eu
cd "$(dirname "$0")/.."

mkdir -p .certs
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt .certs/feedme-root.crt
echo "Certificate exported to .certs/feedme-root.crt"

case $(uname -s) in
  Darwin)
    echo "macOS will ask for your password to add it to your login keychain."
    security add-trusted-cert -r trustRoot \
      -k "$HOME/Library/Keychains/login.keychain-db" .certs/feedme-root.crt
    echo "Done. Quit your browser completely and open it again."
    ;;
  *)
    echo "Import it in your browser (no sudo needed):"
    echo "  Chrome:  chrome://certificate-manager > Local certificates > Installed by you > Trusted certificates > Import"
    echo "  Firefox: Settings > Privacy & Security > View Certificates > Authorities > Import"
    echo "Choose the file: $PWD/.certs/feedme-root.crt"
    ;;
esac
