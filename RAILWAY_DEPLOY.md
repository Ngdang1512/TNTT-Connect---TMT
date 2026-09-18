# Deploy lên Railway.app

## Bước 1: Chuẩn bị GitHub Repository

```bash
cd "/Users/admin/Code/TNTT Connect - TMT"
git init
git add .
git commit -m "Initial commit - TNTT Connect App"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TNTT-Connect.git
git push -u origin main
```

**Ghi chú:** Thay `YOUR_USERNAME` bằng username GitHub của bạn. Repo phải public để Railway có thể access.

---

## Bước 2: Tạo Railway Account

1. Truy cập [railway.app](https://railway.app)
2. Sign up với GitHub account
3. Authorize Railway access GitHub

---

## Bước 3: Setup PostgreSQL Database trên Railway

1. Vào Dashboard → Tạo New Project
2. Chọn **Provision** → **PostgreSQL**
3. Railway sẽ tự tạo database với connection string
4. Copy connection string (sẽ dùng cho API)

**Environment Variables Railway sẽ tạo tự động:**
```
DATABASE_URL=postgresql://postgres:password@host:5432/railway
```

---

## Bước 4: Deploy API Backend

1. Trong same project, chọn **New Service** → **GitHub Repo**
2. Chọn repo `TNTT-Connect`
3. Railway sẽ detect `Dockerfile` (nó sẽ build API)
4. Cấu hình Environment Variables:

```
ASPNETCORE_ENVIRONMENT=Production
ConnectionStrings__DefaultConnection=${{ DATABASE_URL }}
```

5. Railway tự deploy, sẽ cấp domain như: `tntt-connect-api-prod.up.railway.app`

---

## Bước 5: Deploy Frontend

**Option A: Frontend riêng trên Railway**

1. Tạo separate GitHub repo cho frontend
2. Thêm `railway.json` cho frontend:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "heroku.buildpacks",
    "buildpacks": ["heroku/nodejs"]
  },
  "deploy": {
    "startCommand": "npm run build && npx serve -s dist -l 3000"
  }
}
```

3. Deploy như step 4, cộng `VITE_API_BASE_URL=https://tntt-connect-api-prod.up.railway.app/api`

**Option B: Frontend + Backend trong 1 repo (dùng Nginx)**

- Build frontend vào `/public`
- Nginx phục vụ frontend + proxy `/api` → backend
- (Phức tạp hơn, skip nếu không cần)

---

## Bước 6: Database Migration

Railway tự động chạy container, cần manually migrate database:

```bash
# SSH vào API container trên Railway (nếu cần)
# Hoặc chạy locally rồi push:
cd TNTT_Connect_API
dotnet ef database update --connection "postgresql://postgres:password@host:5432/railway"
```

---

## Environment Variables Cần Config

**Trên Railway Dashboard:**
- `ConnectionStrings__DefaultConnection` = `${{ DATABASE_URL }}`
- `ASPNETCORE_ENVIRONMENT` = `Production`
- `ASPNETCORE_URLS` = `http://+:8080` (tự động)

---

## Kiểm Tra Deployment

Sau deploy:
```bash
# Kiểm tra API hoạt động
curl https://tntt-connect-api-prod.up.railway.app/api/students

# Frontend truy cập
https://tntt-connect-frontend-prod.up.railway.app
```

---

## Troubleshooting

- **Logs:** Railway Dashboard → Service → Logs (xem deploy log)
- **Database connection failed:** Check `CONNECTION_STRING` format
- **404 on API:** Kiểm tra route `/api/students` có đúng không
- **CORS error:** Frontend không thể gọi API - check `VITE_API_BASE_URL`

---

## Chi phí

- **Free tier Railway:** $5/tháng credit (đủ cho project nhỏ)
- **PostgreSQL:** Miễn phí (trong free credit)
- **Vượt quá:** ~$0.39/GB CPU-hour

---

## Lợi ích Railway so với VPS

✅ Không cần quản lý server  
✅ Auto-scaling  
✅ SSL tự động  
✅ Git auto-deploy  
✅ Dễ rollback  
✅ Giám sát & logging built-in

