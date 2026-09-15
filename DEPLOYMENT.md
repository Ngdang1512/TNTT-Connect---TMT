# Deployment guide

## 1. Local Docker run

```bash
cd "/Users/admin/Code/TNTT Connect - TMT"
cp .env.example .env
sudo docker compose up --build
```

Then access:
- Frontend: http://localhost/
- API: http://localhost:5219
- SQL Server: localhost:1433

## 2. Azure deployment (recommended)

### Option A: Azure App Service for API + Azure SQL

1. Create Azure SQL Server + Database.
2. Set connection string in App Service configuration:
   - `ConnectionStrings__DefaultConnection` = `Server=<server>.database.windows.net;Database=TNTT_Connect_DB;User Id=<user>;Password=<password>;Encrypt=True;TrustServerCertificate=False;`
3. Publish backend container or .NET app to Azure App Service.
4. Set `ASPNETCORE_URLS` to `http://+:8080` on container-based app.

### Option B: Azure Container Apps

1. Push both API and frontend images to Azure Container Registry.
2. Create Container App for API and one for frontend.
3. Set frontend API base to `/api` and route `/api` to backend service.

### Option C: Static frontend + cloud API

- Deploy frontend to Azure Static Web Apps or Azure Storage static site.
- Deploy API to Azure App Service / Container Apps.
- Set `VITE_API_BASE_URL` to the live API URL.

## 3. Database migration

```bash
cd TNTT_Connect_API
dotnet ef database update
```

## 4. Notes

- The project is already configured to work with a cloud-ready connection string and reverse-proxy headers.
- For production, do not hardcode local `localhost` values in the frontend.
- Prefer environment variables for the API URL and SQL connection string.
