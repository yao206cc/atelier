set -eu
cd /srv/atelier

echo "--- challenge path test ---"
mkdir -p acme/.well-known/acme-challenge
printf 'ok\n' > acme/.well-known/acme-challenge/probe
sleep 1
curl -fsS http://plus7.store/.well-known/acme-challenge/probe || { echo "CHALLENGE PATH FAILED"; exit 1; }
rm -f acme/.well-known/acme-challenge/probe

echo "--- switch renewal to webroot ---"
sudo /root/.acme.sh/acme.sh --issue -d plus7.store --webroot /srv/atelier/acme --server zerossl --force
sudo /root/.acme.sh/acme.sh --install-cert -d plus7.store --server zerossl \
  --fullchain-file /srv/atelier/certs/fullchain.pem \
  --key-file       /srv/atelier/certs/key.pem \
  --reloadcmd      'docker restart atelier-nginx'

echo "--- drop the stop/start hooks (webroot needs no downtime) ---"
CONF=/root/.acme.sh/plus7.store_ecc/plus7.store.conf
sudo sed -i '/^Le_PreHook=/d;/^Le_PostHook=/d' "$CONF"
sudo /root/.acme.sh/acme.sh --info -d plus7.store | grep -E 'Le_Webroot|Le_RealCertPath|Le_RealKeyPath|Le_ReloadCmd|Le_PreHook|Le_PostHook' || true

echo "--- cert ---"
sudo openssl x509 -in /srv/atelier/certs/fullchain.pem -noout -subject -dates
