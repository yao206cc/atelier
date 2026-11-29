# 全新部署 — plus7.store

旧站点不迁移、不接管。新栈从零开始：新容器、新证书、新 nginx 配置。
旧 nginx 容器和宿主机 nginx 服务会被**删除/停用**。

```
GitHub push → 构建镜像 → 推 TCR → SSH → docker compose up -d → 健康检查
```

服务器上只有一个 compose 栈：

```
/srv/atelier/
├── docker-compose.yml     nginx + web
├── nginx/default.conf     由 workflow 同步
├── certs/                 acme.sh 签发并安装到这里
├── acme/                  ACME webroot（预留）
├── data/uploads/          上传文件
└── .env                   SITE_URL / IMAGE
```

---

## 第 1 步 · GitHub Secrets

仓库 → Settings → Secrets and variables → Actions：

| Secret | 值 |
| --- | --- |
| `SERVER_HOST` | `<SERVER_IP>` |
| `SERVER_USER` | `ubuntu` |
| `SERVER_PORT` | `22` |
| `SERVER_SSH_KEY` | 部署私钥全文 |
| `REGISTRY_USERNAME` | `<TCR_USERNAME>` |
| `REGISTRY_PASSWORD` | TCR 访问凭证密码 |

镜像地址 `sgccr.ccs.tencentyun.com/atelier/atelier-repository` 和域名 `https://plus7.store`
已写进 workflow 默认值，**不需要配 Variables**。

```bash
ssh-keygen -t ed25519 -C "gh-actions" -f ~/.ssh/atelier_deploy -N ""
ssh-copy-id -i ~/.ssh/atelier_deploy.pub ubuntu@<SERVER_IP>
ssh -i ~/.ssh/atelier_deploy ubuntu@<SERVER_IP> 'echo ok'
```

---

## 第 2 步 · 服务器全新初始化（一次性）

```bash
scp deploy/fresh-setup.sh deploy/docker-compose.stack.yml deploy/nginx.container.conf \
    ubuntu@<SERVER_IP>:/tmp/

ssh ubuntu@<SERVER_IP> \
  'sudo bash /tmp/fresh-setup.sh plus7.store 你的邮箱@example.com zerossl'
```

脚本依次做：

1. **删掉**占用 80/443 的旧容器，停用宿主机 nginx 服务
2. 安装 acme.sh（如未安装）并注册 ZeroSSL 账户
3. 用 **standalone** 方式签发**全新证书**，安装到 `/srv/atelier/certs/`；
   同时写入 pre/post hook：续期时自动停/起 `atelier-nginx`
4. 创建 `/srv/atelier/{nginx,certs,acme,data/uploads}` 与 `.env`

> 邮箱用于 ACME 账户注册（可以随便用常用邮箱，不会公开）。
> 第二步若报证书签发失败，最常见原因是 80 端口没放开或 AAAA 记录指向了不响应 IPv6 的地址——见文末。

腾讯云控制台 → 轻量服务器 → 防火墙：放行 **TCP 80、TCP 443**（80 必须长期开放，续期要用）。

此时 80/443 是空的，旧站已下线。下一步 push 之后新站上线。

---

## 第 3 步 · 推送

```bash
git add -A && git commit -m "chore: fresh deploy setup" && git push origin main
```

Actions → **deploy**：

1. 构建并推送 `sgccr.ccs.tencentyun.com/atelier/atelier-repository:<sha>`
2. SSH 写入 `IMAGE=` 到 `.env`
3. `docker compose pull web` → `docker compose up -d`（先 web 健康，再起 nginx）
4. 健康检查失败 → 自动回滚上一版镜像

### 验证

```bash
curl -sI https://plus7.store | head -1
curl -s  https://plus7.store/api/health
ssh ubuntu@<SERVER_IP> 'docker ps --format "table {{.Names}}\t{{.Status}}"'
```

---

## 日常发布

```bash
git push origin main
```

---

## 回滚

- Actions → 上一次成功的 deploy → **Re-run all jobs**
- 或服务器：

```bash
cd /srv/atelier
sudo sed -i 's|^IMAGE=.*|IMAGE=sgccr.ccs.tencentyun.com/atelier/atelier-repository:<旧sha>|' .env
sudo docker compose up -d
```

---

## 证书

- 新证书由 acme.sh 签发（ZeroSSL 或 Let's Encrypt），装在 `/srv/atelier/certs/`
- 续期由 acme.sh 的 cron 自动执行；`--pre-hook` 停 nginx、`--post-hook` 起 nginx
- 查看：`acme.sh --info -d plus7.store`
- 手动续期：`acme.sh --renew -d plus7.store --force`

### 如果签发失败

| 原因 | 处理 |
| --- | --- |
| 80 端口未放行 | 腾讯云防火墙放行 80 |
| 80 仍被占用 | `ss -ltnp \| grep :80` 找到进程停掉 |
| AAAA 记录导致校验走 IPv6 失败 | 临时删掉 AAAA，或重新签发加 `--listen-v6` |
| ZeroSSL 注册失败 | 换 Let's Encrypt：把第三个参数改成 `letsencrypt` |

---

## 排错

| 现象 | 处理 |
| --- | --- |
| 502 | `docker logs atelier-web --tail 50`（多半缺 `SITE_URL`） |
| nginx 起不来 | `docker logs atelier-nginx --tail 50`，检查 `/srv/atelier/certs/` |
| 访问仍是旧页面 | 旧容器没删干净：`docker ps -a`，`docker rm -f` |
| TCR 401 | 用访问凭证账号密码，不是 SecretId/SecretKey |
| 重启后端口冲突 | `systemctl list-units \| grep nginx`，禁用残留单元 |
