# Deployment Guide (Localhost & Custom Domain + HTTPS)

## 1. Localhost Deploy (1 Command with Docker)
```bash
cp .env.example .env
docker compose up -d --build
docker exec -it clinic_api npm run prisma:seed
```
- **App UI**: http://localhost
- **Swagger API Docs**: http://localhost/api/v1/docs
- **MinIO Console**: http://localhost:9001

## 2. Custom Domain + Free HTTPS (Ubuntu VPS)
1. Point your domain DNS `A` record (e.g., `klinika.uz`) to your VPS public IP.
2. In `.env`, set:
   ```env
   CORS_ORIGIN=https://klinika.uz
   NGINX_CONF=nginx.conf
   ```
   (Make sure `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ENCRYPTION_KEY`, and `HASH_HMAC_KEY` are strong random 64-char hex strings.)
3. Obtain SSL certificate via Certbot and place `fullchain.pem` & `privkey.pem` in `deploy/nginx/certs/`:
   ```bash
   sudo certbot certonly --standalone -d klinika.uz
   mkdir -p deploy/nginx/certs
   sudo cp /etc/letsencrypt/live/klinika.uz/fullchain.pem deploy/nginx/certs/
   sudo cp /etc/letsencrypt/live/klinika.uz/privkey.pem deploy/nginx/certs/
   docker compose up -d --build
   docker exec -it clinic_api npm run prisma:seed
   ```
4. Your clinic platform will be live at **`https://klinika.uz`** (with automatic HTTP -> HTTPS redirect and WSS WebSockets).

## 3. Automatic Daily DB Backups
```bash
chmod +x deploy/scripts/backup.sh deploy/scripts/restore.sh
crontab -e
# Daily 02:00 AM backup:
0 2 * * * /opt/oltin_vodiyy/deploy/scripts/backup.sh >> /var/log/clinic_backup.log 2>&1
```
