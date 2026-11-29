set -eu
cd /srv/atelier
echo "--- containers ---"
docker ps
echo "--- compose ps ---"
docker compose ps
echo "--- acme info ---"
sudo /root/.acme.sh/acme.sh --info -d plus7.store | grep -E 'Le_Webroot|Le_RealCertPath|Le_ReloadCmd|Le_PreHook|Le_PostHook' || true
