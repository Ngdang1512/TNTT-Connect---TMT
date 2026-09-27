# TNTT Connect - Bao cao trang thai du an

> Cap nhat: 2026-09-18
>
> Tai lieu nay tong hop trang thai ma nguon va qua trinh thiet lap moi truong tren may Windows hien tai.

## 1. Tong quan

TNTT Connect la ung dung quan ly thieu nhi/thiếu nhi TNTT, gom:

- Backend ASP.NET Core Web API.
- Frontend React + Vite.
- PostgreSQL lam co so du lieu runtime hien tai.
- Docker Compose cho local deployment.
- Railway la phuong an deploy cloud da duoc chuan bi trong repo.

## 2. Cau truc repository

| Duong dan | Vai tro |
|---|---|
| `frontend/` | Ung dung React/Vite, giao dien va API client |
| `TNTT_Connect_API/` | ASP.NET Core Web API |
| `TNTT_Connect_API/Controllers/` | REST endpoints cho hoc sinh va diem danh |
| `TNTT_Connect_API/Models/` | Entity domain, hien co `Student` |
| `TNTT_Connect_API/Data/` | `AppDbContext` cua Entity Framework Core |
| `frontend/src/api/tnttApi.ts` | Client goi API backend |
| `docker-compose.yml` | PostgreSQL + API + Nginx frontend |
| `frontend/Dockerfile` | Build frontend va dong goi Nginx |
| `TNTT_Connect_API/Dockerfile` | Build/chay API container |
| `frontend/nginx.conf` | Phuc vu SPA va proxy `/api/` sang API |
| `DEPLOYMENT.md` | Huong dan deploy cu va local |
| `RAILWAY_DEPLOY.md` | Huong dan deploy Railway |
| `railway.json` | Cau hinh build/deploy Railway |
| `PRD_TMT_Connect.html` | Tai lieu PRD giao dien HTML |
| `.env.example` | Mau bien moi truong cho database |

## 3. Ngon ngu va cong nghe

### Backend

- C#.
- .NET 10 (`TargetFramework: net10.0`).
- ASP.NET Core Web API.
- Entity Framework Core 8.0.12.
- Npgsql Entity Framework Core PostgreSQL 8.0.4.
- OpenAPI package `Microsoft.AspNetCore.OpenApi` 10.0.2.

### Frontend

- TypeScript trong cac component `.tsx`.
- JavaScript/JSX trong `App.jsx`, `main.jsx` va cac file cau hinh.
- React 19.2.8.
- Vite 8.3.0.
- Tailwind CSS 4.3.3 va PostCSS.
- `lucide-react` cho icon.
- `html5-qrcode` cho quet QR.
- `xlsx` cho import/xuat Excel.
- Oxlint cho lint.

### Database va van hanh

- PostgreSQL 16 Alpine trong Docker Compose.
- Docker/Docker Compose.
- Nginx 1.27 Alpine cho frontend production.
- Railway deployment config.
- Git repository, nhanh hien tai: `main`.

## 4. Chuc nang dang co

### Frontend screens

- PIN gate.
- Man hinh quet QR.
- Man hinh bang diem.
- Dashboard phu huynh.
- Dashboard admin.
- Dashboard leader.
- Dashboard giao ly vien.
- Dashboard hoc sinh.
- Import danh sach hoc sinh tu Excel.
- Dieu huong responsive desktop/mobile.

### Backend endpoints

Base route: `/api`

#### Students

- `GET /api/students`: lay danh sach hoc sinh.
- `GET /api/students/{id}`: lay mot hoc sinh theo UUID.
- `POST /api/students`: tao hoc sinh.
- `POST /api/students/bulk`: import nhieu hoc sinh.
- `PUT /api/students/{id}`: cap nhat hoc sinh.
- `DELETE /api/students/{id}`: xoa hoc sinh.
- `GET /api/students/summary`: thong ke theo nganh va phan doan.

#### Attendance

- `POST /api/attendance/scan`: nhan ma QR UUID, tim hoc sinh va tra ket qua diem danh.

### Database model

Entity hien tai: `Student`

- `Id: Guid`.
- `FullName: string`.
- `Nganh: string`.
- `PhanDoan: string`.
- `Phone: string`.

Schema dang duoc tao bang `dbContext.Database.EnsureCreated()` khi API khoi dong.

## 5. Trang thai da hoan thanh

### Ma nguon va build

- Da quet va xac dinh project backend/frontend.
- Da restore NuGet backend thanh cong.
- Da cai/xac nhan `dotnet-ef` 10.0.12.
- Da cai dependency frontend bang `npm install`.
- Frontend build production da thanh cong bang Vite.
- Backend build da thanh cong bang .NET SDK 10.
- Da sua loi JSX ky tu thua trong `frontend/src/AdminDashboard.tsx` de Vite parse duoc.
- Da kiem tra Git tu `D:\Git\cmd\git.exe`; Git version da xac nhan la 2.55.0.windows.5.

### Moi truong Windows

- Node.js 24.19.0.
- npm 11.17.0.
- .NET SDK 10.0.401.
- SSMS 20 da duoc cai.
- Git da co trong `D:\Git` va da duoc them vao PATH user trong qua trinh setup.

### Chay giao dien

- Vite da tung chay voi `--host 0.0.0.0 --port 5173`.
- URL LAN da tung duoc xac nhan: `http://192.168.1.147:5173/`.
- Cau hinh Vite da co `host: true` va `allowedHosts: true`.

## 6. Viec chua hoan thanh

### 6.1 Database local chua duoc xac nhan day du

Cau hinh ma nguon hien tai dung PostgreSQL, khong phai SQL Server:

- Docker Compose dung service `postgres`.
- Backend dung `UseNpgsql`.
- Connection string dung `Host=...;Port=5432;Database=...`.

SSMS/SQL Server khong phai database runtime cua cau hinh Compose hien tai. Neu muon dung SQL Server, can doi provider Npgsql sang SQL Server va doi Docker/database config dong bo; khong nen tron lan hai stack.

### 6.2 Docker/WSL2 da san sang

- Docker Desktop 4.91.0 va Linux engine 29.8.0 da chay thanh cong.
- WSL2 backend da hoat dong.
- `docker compose up -d --build` da build va khoi dong duoc toan bo stack.

### 6.3 Stack PostgreSQL runtime da xac nhan

- `tntt-postgres` da healthy va chap nhan ket noi.
- `tntt-api` da ket noi database va tao bang `Students`.
- `tntt-frontend` da proxy `/api/` sang backend thanh cong.
- Frontend, API truc tiep va API qua Nginx deu tra HTTP 200.

Lenh van hanh:

```powershell
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 api
```

### 6.4 API production van con mot so diem can xem lai

- `app.UseHttpsRedirection()` co the gay redirect khong mong muon khi chay HTTP sau reverse proxy neu header/proxy config khong dong bo.
- CORS dang `AllowAnyOrigin`, phu hop local prototype nhung can gioi han domain khi production.
- `EnsureCreated()` thuan tien cho prototype nhung khong thay the migration versioned khi du an phat trien.
- Chua co authentication/authorization that; PIN va role hien tai dang o frontend.
- `handlePinSuccess()` chon role ngau nhien de demo, khong phai dang nhap that.
- Chua co test tu dong cho API/frontend.
- Chua co health check endpoint rieng.

### 6.5 Dependency va repository

- `npm install` co bao cao 1 high severity vulnerability; can chay `npm audit` va danh gia truoc khi nang cap.
- Backend truoc do tung co canh bao package OpenAPI; can kiem tra lai sau lan migrate PostgreSQL.
- Thu muc build/cache va log local co the dang nam trong workspace (`bin`, `obj`, `node_modules`, `api.log`, `frontend.log`); can dam bao `.gitignore` phu hop.
- Co file `frontend/package (1).json`, can xac dinh co phai file backup khong va xoa/doi ten neu khong con dung.
- Tai lieu `DEPLOYMENT.md` co noi dung cu ve SQL Server va duong dan macOS, can cap nhat cho PostgreSQL/Windows.

## 7. Ke hoach de chay local day du

### Phuong an A - Docker Compose, khuyen nghi

Dieu kien:

- Docker Desktop Linux engine dang Running.
- WSL2 va virtualization da bat neu Docker yeu cau.

Lenh:

```powershell
cd "D:\Code\TNTT-Connect---TMT"
docker compose up -d --build
docker compose ps
```

URL du kien:

- Frontend: `http://localhost/` hoac `http://<IP-LAN>/`.
- API: `http://localhost:5219`.
- PostgreSQL: `localhost:5432`.

Kiem tra:

```powershell
Invoke-WebRequest http://localhost/ -UseBasicParsing
Invoke-WebRequest http://localhost:5219/api/students -UseBasicParsing
```

### Phuong an B - Chay native Windows

Dieu kien:

- PostgreSQL for Windows da cai va service dang chay.
- Connection string trong `appsettings.Development.json` phu hop PostgreSQL local.

Lenh:

```powershell
cd "D:\Code\TNTT-Connect---TMT\TNTT_Connect_API"
dotnet restore
dotnet run --urls "http://0.0.0.0:5219"
```

Terminal khac:

```powershell
cd "D:\Code\TNTT-Connect---TMT\frontend"
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

## 8. Ke hoach hoan thien chuc nang

1. PostgreSQL da duoc chot lam database runtime.
2. Docker Compose runtime da duoc xac nhan hoat dong.
3. Chuyen `EnsureCreated()` sang EF Core migrations.
4. Them health check cho API va database.
5. Them authentication/authorization that thay cho PIN va role ngau nhien.
6. Ket noi cac dashboard voi API thay vi du lieu demo neu con thieu.
7. Them validation, logging va error response thong nhat.
8. Gioi han CORS theo domain/frontend host.
9. Bo sung test API cho CRUD student, summary va QR scan.
10. Cap nhat `DEPLOYMENT.md` de dong bo voi PostgreSQL, Windows va Railway.
11. Kiem tra va xu ly npm audit, sau do chay lai build/lint.
12. Cau hinh CI/CD cho build backend/frontend va deploy Railway.

## 9. Quy trinh kiem tra de nghiem thu

```powershell
# Backend
cd "D:\Code\TNTT-Connect---TMT\TNTT_Connect_API"
dotnet restore
dotnet build --no-restore

# Frontend
cd "D:\Code\TNTT-Connect---TMT\frontend"
npm install
npm run build
npm run lint

# Docker neu engine san sang
cd "D:\Code\TNTT-Connect---TMT"
docker compose config
docker compose up -d --build
docker compose ps
```

## 10. Dinh huong san pham da chot ngay 2026-09-18

Day la muc tieu nghiep vu chinh thuc thay cho luong PIN demo va chon vai tro ngau nhien hien tai.

### 10.1 Vai tro va pham vi quyen

- `Super Admin`: tai khoan cao nhat, duy nhat do chu he thong nam giu; toan quyen cau hinh, tai khoan, phan quyen, du lieu, khoa/mo so diem, thu hoi QR/phien dang nhap va audit log.
- `BDH`: quan ly nghiep vu nam hoc, lop, GLV va thieu nhi trong pham vi duoc cap.
- `GLV`: chi xem lop duoc phan cong; quet QR, diem danh thu cong va nhap diem cho cac lop do.
- `Phu huynh/TN`: chi doc chuyen can, diem so va thong bao cua ho so da duoc lien ket.
- Backend la noi quyet dinh vai tro va quyen. Frontend chi hien thi giao dien tuong ung, khong duoc tu cap quyen.

### 10.2 Chien luoc dang nhap

- Super Admin: tai khoan + mat khau; OTP khi dang nhap thiet bi moi/khac phuc tai khoan.
- BDH: tai khoan ca nhan; khong dung chung PIN hoac tai khoan.
- GLV: so dien thoai + OTP lan dau tren thiet bi moi, sau do ghi nho thiet bi.
- Phu huynh: nut `Xem ket qua cua be` tu Zalo/Magic Link; OTP chi khi lien ket thiet bi lan dau hoac can xac minh lai.
- Khong bat phu huynh tai app, tao mat khau hay nhap OTP trong moi lan xem.

### 10.3 Nguyen tac QR

- Moi nhan su va thieu nhi co QR dinh danh rieng.
- QR chi chua token ngau nhien; khong chua role, PIN, JWT hoac thong tin ca nhan.
- QR thieu nhi dung cho diem danh, khong tu cap quyen xem bang diem/chuyen can.
- QR co the thu hoi va cap lai khi mat the, lo anh ma hoac nghi phuc vu.
- Khi GLV da dang nhap quet QR thieu nhi, he thong ghi nhan diem danh trong pham vi lop duoc phan cong.

### 10.4 Trang thai runtime moi nhat

- Docker Desktop Linux engine da chay thanh cong.
- `postgres`, `api`, `frontend` da duoc build va khoi dong bang Docker Compose.
- PostgreSQL healthy; API va frontend tra HTTP 200.
- URL demo: `http://localhost/`; API: `http://localhost:5219/api/students`.
- Bang `Students` da duoc tao, nhung database chua co mo hinh tai khoan/phan quyen/nghiep vu day du.

### 10.5 Ke hoach khoi dong lai tu nen tang

1. Thiet ke schema: Users, Roles, UserRoles, Students, Guardians, Classes, ClassAssignments, QrCredentials, Attendances, Scores, Sessions, OtpChallenges va AuditLogs.
2. Chuyen `EnsureCreated()` sang EF Core migrations.
3. Xay dung authentication va authorization backend theo nguyen tac deny-by-default.
4. Xay dung man hinh dang nhap va Dashboard Super Admin truoc.
5. Xay dung quan ly BDH/GLV/TN/lop va phan cong GLV.
6. Hoan thien diem danh QR, diem danh thu cong, offline queue va dong bo.
7. Hoan thien bang diem, tinh trung binh va khoa/mo so diem.
8. Xay dung Magic Link/Zalo va Parent Portal read-only.
9. Them audit log, rate limit, thu hoi session/QR, test tu dong va health check.

### 10.6 Nguyen tac phi loi nhuan va toi uu chi phi

- Day la du an phi loi nhuan duoc dong gop cho Giao xu; giai doan xay dung, demo va pilot uu tien chi phi gan 0.
- Uu tien ma nguon mo va stack hien tai: React, .NET, PostgreSQL, Docker, Nginx.
- Khong phu thuoc bat buoc vao SMS OTP, Zalo API, email giao dich hoac dich vu identity tinh phi trong ban dau.
- BĐH/GLV giai doan dau co the dung tai khoan + mat khau; ma xac minh thiet bi moi co the do Super Admin cap trong pilot.
- Magic Link phu huynh duoc he thong tao va co the gui thu cong qua Zalo hien co; tu dong hoa gui tin la nang cap sau khi co ngan sach.
- Thiet ke `OtpProvider`, `MessageProvider` va cac tich hop ngoai qua interface/adapter de thay che do demo bang nha cung cap tra phi ma khong sua nghiep vu cot loi.
- Khong hy sinh cac kiem soat mien phi va bat buoc: hash mat khau, rate limit, RBAC backend, token ngau nhien, thu hoi session/QR, audit log va sao luu du lieu.
- PostgreSQL la nguon du lieu chinh, phai co kha nang backup/export va khong bi khoa vao nha cung cap ha tang.
- Truoc moi nang cap tra phi can co uoc tinh chi phi, loi ich, gioi han mien phi va phuong an quay lui.

### 10.7 Tien do khoi dong lai

- Da bat dau Giai doan 1 - Nen tang chi phi thap.
- Da mo rong domain model tu mot bang `Students` thanh schema nen tang cho Users/Roles, lop, phu huynh, QR, diem danh, diem so, phien dang nhap, OTP va audit log.
- Da tao EF Core migration `InitialPlatformSchema`.
- Da seed ba vai tro he thong co dinh: `SUPER_ADMIN`, `EXECUTIVE`, `TEACHER`.
- Backend build thanh cong va migration `InitialPlatformSchema` da duoc ap dung len database sach.
- Volume demo cu chi co bang `Students` rong da duoc xoa co chu dich va tao lai bang Docker Compose.
- `EnsureCreated()` da duoc thay bang `Migrate()` khi API khoi dong.
- Tai khoan `superadmin` da duoc bootstrap tu bien moi truong; mat khau ngau nhien chi nam trong file `.env` local bi Git bo qua va duoc luu dang hash trong database.
- Ca ba container dang chay; PostgreSQL healthy, frontend va API deu tra HTTP 200.
- Da xay dung API `POST /api/auth/login`, `GET /api/auth/me` va `POST /api/auth/logout` cho Super Admin.
- Session dung token ngau nhien 256-bit; database chi luu SHA-256 hash, trinh duyet nhan cookie HttpOnly/SameSite.
- Da them gioi han 5 lan thu dang nhap trong 5 phut theo dia chi IP.
- CORS da bo `AllowAnyOrigin`, chi cho phep frontend local da cau hinh va ho tro cookie credentials.
- Da kiem thu thanh cong luong `login (200) -> me (200) -> logout (204) -> me (401)`.
- Da thay man hinh PIN va chon role ngau nhien bang man hinh dang nhap tai khoan that.
- Frontend tu goi `/api/auth/me` khi tai trang, chi mo Dashboard Super Admin khi session co role `SUPER_ADMIN`.
- Sidebar hien thi dung nguoi dang nhap va co nut dang xuat thu hoi session.
- API Students chi cho `SUPER_ADMIN,EXECUTIVE`; API Attendance chi cho `SUPER_ADMIN,EXECUTIVE,TEACHER`.
- Da kiem thu qua Nginx: chua dang nhap `401`, login `200`, me co role `SUPER_ADMIN`, logout `204`.
- Da xay dung module `Tài khoản BĐH & GLV` trong Dashboard Super Admin.
- Super Admin co the xem danh sach, tao tai khoan, gan role `EXECUTIVE`/`TEACHER`, khoa/mo va dat lai mat khau.
- Mat khau tam duoc sinh ngau nhien, chi tra ve mot lan; dat lai mat khau se thu hoi cac session cu.
- Backend ngan Super Admin tu khoa/ha quyen chinh minh va ngan sua tai khoan co role `SUPER_ADMIN`.
- Moi thao tac tao, sua, khoa/mo va reset mat khau deu ghi audit log.
- Da tao tai khoan thu nghiem `glv.demo` role `TEACHER`; co the reset mat khau tu giao dien khi can demo.
- Da kiem thu authorization: khong dang nhap tra `401`; Super Admin lay danh sach thanh cong `200`.
- Da them migration `AddMustChangePassword` va ap dung thanh cong.
- Tai khoan moi hoac vua reset se bi chan tai man hinh doi mat khau tam, chua duoc vao dashboard.
- Da them API `POST /api/auth/change-password`; mat khau moi toi thieu 12 ky tu, phai khac mat khau cu.
- Doi mat khau thanh cong thu hoi cac session khac, giu session hien tai va ghi audit log.
- Da kiem thu luong `reset -> login mustChange=true -> change password 200 -> mustChange=false`.
- Giao dien tai khoan da co tim kiem theo ten/username/SDT va loc theo vai tro/trang thai.
- Da co modal sua ho ten, SDT va vai tro; co hop xac nhan rieng cho khoa/mo va reset mat khau.
- Da bo sung loading state, thong bao thanh cong/that bai va hop mat khau tam co nut sao chep.
- Da kiem thu API cap nhat role/trang thai theo vong `TEACHER -> EXECUTIVE/locked -> TEACHER/active`, deu tra `200`.
- Da xay dung API va giao dien quan ly nam hoc: tao nam hoc, chon nam hien hanh, xem so lop.
- Da xay dung API va giao dien lop: tao/sua, nganh, phan doan, trang thai va so hoc sinh.
- Da xay dung giao dien phan cong nhieu GLV cho lop va chon mot GLV phu trach chinh.
- Chi tai khoan GLV dang hoat dong moi duoc phan cong; thay doi phan cong duoc ghi audit log.
- Endpoint nam hoc/lop yeu cau dang nhap: khong dang nhap `401`, Super Admin doc du lieu `200`.
- Khong tao du lieu nam hoc/lop mau de nguoi dung co the nhap du lieu that ngay tren giao dien.
- Da them migration `AddStudentChristianName` va ap dung thanh cong tren PostgreSQL.
- Ho so thieu nhi da duoc lien ket voi lop bang `ClassEnrollment`, khong con phu thuoc vao ten lop luu dang chuoi.
- Form them/sua thieu nhi tai Dashboard Super Admin da lay danh sach lop dang hoat dong tu nam hoc hien hanh va luu bang `ClassGroupId`.
- Danh sach thieu nhi hien thi ten thanh, lop, nganh va phan doan tu quan he lop thuc; ho so da ngung hoat dong khong con hien trong danh sach quan ly.
- Import Excel da doi chieu ten lop voi lop thuc trong he thong, tu choi dong khong tim thay lop va tai lai du lieu tu server sau khi nhap.
- Backend va frontend build thanh cong; Docker da duoc build lai va ba container dang chay.
- Da kiem tra dang nhap Super Admin va truy cap API co bao ve; rate limit tra `429` khi co qua nhieu lan dang nhap lien tiep.
- Buoc ke tiep: hoan thien giao dien quan ly ho so thieu nhi (loc theo nam hoc/lop, thong bao loi import chi tiet, file mau), sau do moi chuyen sang nghiep vu diem danh.
- Da doi chieu file lop thuc te `2026 - 2027 DANH SACH LOP KHAI TAM 1A.xlsx`: tieu de nam o dong 4, ho va ten tach cot, gioi tinh danh dau bang cot Nu, co ngay sinh va ghi chu.
- Bo import Excel da tu dong tim dong tieu de, ghep cot Ho + Ten, doc Ten Thanh, gioi tinh, ngay sinh, ghi chu va nhan dien ten lop tu ten file/tieu de.
- Da them cac truong `Gender`, `DateOfBirth`, `Notes` vao ho so va ap dung migration `AddStudentProfileFields`.
- Giao dien ho so da co loc theo lop; form them/sua co gioi tinh, ngay sinh va ghi chu; loi import hien thi nguyen nhan cu the.
- Giao dien Quan ly lop da duoc lam lai: tong quan so lop/si so/lop chua phan cong, tim kiem, trang thai GLV ro rang va nut phan cong noi bat.
- Modal phan cong cho phep chon nhieu GLV, chon GLV chinh, hien so nguoi da chon va huong dan khi chua co tai khoan GLV.
- Buoc ke tiep: bo sung man xem chi tiet ho so theo tung lop va chuc nang tai file Excel mau tu he thong.
- Da sua loi import `Failed to fetch`: EF Core 8 gap loi khi dich `Guid[].Contains` tren runtime .NET 10 trong buoc kiem tra lop cua bulk import; da chuyen sang collection tuong thich.
- Da trien khai lai API va kiem tra endpoint bulk chay het truy van, tra loi validation `400` dung thay vi lam rot ket noi. Lan import loi truoc khong ghi du lieu do loi xay ra truoc `SaveChanges`.
- Da sua loi phan cong GLV do cung xung dot `Guid[].Contains` giua EF Core 8 va .NET 10; endpoint phan cong da tra validation binh thuong, khong con rot ket noi.
- Da them API xoa lop: chi xoa lop khong co ho so thieu nhi; lop dang/da co enrollment bi chan de bao ve du lieu.
- Da xoa lop rong `Chien Con 1`; lop `Khai Tam 1A` va 24 ho so duoc giu nguyen.
- Giao dien giai thich Phan doan la nhom quan ly gom nhieu lop lien quan (vi du Chien Con), khong bat buoc nhap.
- Bo loc danh sach thieu nhi theo lop duoc giu; tong so GLV tren Dashboard da lay tu tai khoan TEACHER dang hoat dong thay cho gia tri ghi cung `0`.
- Da sua cache danh sach lop o Dashboard: moi lan quay lai Ho so Thieu nhi se tai lai lop cua nam hien hanh; truoc khi import cung tai lai mot lan nua de tranh dung danh sach cu.
- Da sua dieu kien loc de bo loc lop ap dung cho toan bo tim kiem thay vi chi nhanh tim theo ho ten.
- Da xac nhan API tra ca hai lop dang hoat dong: `Khai Tam 1A` va `Khai Tam 2B`.
- Danh sach ho so da chuyen sang che do moi trang mot lop: tu dong chon lop dau tien, khong con trang `Tat ca lop`.
- Moi lop hien thi toan bo thieu nhi tren mot trang, khong chia pagination 8 dong.
- Cot Ma QR tren bang lop da duoc thay bang STT; STT duoc danh lai tu 1 trong tung lop.
- Thu tu hoc sinh duoc sap theo ten goi (tu cuoi trong ho ten) A-Z bang locale tieng Viet, phu hop cach sap xep cua file Excel mau.
- Da cai Impeccable project-local cho Codex va khoi tao `PRODUCT.md` lam nguon su that san pham.
- Huong thiet ke duoc chon: `So muc vu hien dai`, mode `Operate`, trien khai code-first; direction contract nam tai `.impeccable/surfaces/admin-dashboard.md`.
- Da ap dung lop thiet ke dau tien cho Admin shell va Ho so Thieu nhi: nen giay nga, muc do cho hanh dong, bang co duong ke ro, bo card long nhau va mobile nav o canh duoi.
- Frontend build thanh cong, Impeccable detector tra danh sach rong, Docker frontend da duoc trien khai lai.
- Da thiet ke lai man Quan ly lop theo direction `So muc vu hien dai`: khu lam viec nam hoc ro rang, muc luc nam hoc, dong them lop gon, dai tong quan va bang lop co thu bac thong tin de quet nhanh.
- Chuc nang phan cong GLV duoc dua thanh hanh dong chinh tren tung lop; hop thoai hien so GLV da chon, GLV phu trach chinh, trang thai rong va thong bao loi/thanh cong ro rang.
- Nut xoa lop duoc vo hieu hoa khi lop da co thieu nhi va co giai thich ly do; cac thao tac sua/xoa/phan cong giu nguyen nghiep vu va API hien tai.
- Giao dien Quan ly lop da bo emoji, dung bo icon nhat quan, co focus state, responsive cho desktop/mobile; frontend build thanh cong va Impeccable detector khong phat hien vi pham.
- Docker frontend da duoc build va trien khai lai sau dot thiet ke Quan ly lop.
- Da thay the phong cach `So muc vu hien dai` do tao cam giac hanh chinh/cu bang mot admin workspace hien dai: sidebar mau than, nen trung tinh, mau do dung co kiem soat cho nhan dien va hanh dong.
- Da tao trang Tong quan dieu hanh rieng thay vi dung chung man Ho so: hien trang thai he thong, so thieu nhi/GLV/lop, tac vu nhanh va muc do san sang du lieu.
- Da chuyen menu va cac chi so khoi emoji sang bo icon Lucide dong nhat; ten/avatar tren topbar lay tu tai khoan dang dang nhap.
- Trang Bao cao co empty state ro rang trong luc cho hoan thien nghiep vu; khung dashboard moi responsive voi bottom navigation tren mobile.
- Frontend build thanh cong, Impeccable detector tra `[]`, va ban moi da duoc trien khai tren Docker.
- Da chuan hoa input, textarea va select/dropdown tren Admin Dashboard: chieu cao 44px, focus ring, hover state, mau placeholder va mui ten dropdown Lucide dong nhat.
- Da thiet ke lai toan bo man Tai khoan & phan quyen: tong quan BĐH/GLV/tai khoan khoa, form tao co nhan, tim kiem va loc, bang nhan su, trang thai rong va responsive.
- Cac nghiep vu tai khoan hien co duoc dua ra ro rang: tao tai khoan, sua thong tin, doi vai tro, khoa/mo, reset mat khau, sao chep mat khau tam va thu hoi phien cu.
- Super Admin duoc hien thi la tai khoan bao ve; khong xoa cung tai khoan nhan su de giu lich su phan cong va audit, thay bang khoa tai khoan.
- Da thay cac emoji con lai o nut import va hop xac nhan xoa bang icon dong nhat; frontend build thanh cong, detector tra `[]` va Docker da cap nhat.
- Da thiet ke lai Dashboard GLV thanh workspace responsive: chon lop, tong quan si so, danh sach nhanh, diem danh truc tiep, tim kiem thieu nhi va dang xuat.
- Trang diem danh GLV hien ghi ro du lieu dang o che do demo/chua luu backend; trang Nhap diem hien empty state dung vi endpoint diem chua duoc xay dung.
- Da tao `FamilyDashboard` dung chung cho TN va PH: ho so mot em, chuyen can, diem so, thong bao, dieu huong don gian va bottom navigation tren dien thoai.
- `StudentDashboard` va `ParentDashboard` da dung cung mot he giao dien nhung co copy phu hop tung doi tuong; hien chua noi vao App vi chua co cong truy cap/xac thuc TN-PH.
- GLV da duoc noi nut dang xuat vao session that; font Be Vietnam Pro va icon Lucide duoc dung cho hai trai nghiem moi.
- Build Docker frontend thanh cong; can xay backend chuyen can, diem so va co che truy cap read-only TN/PH de cac man moi co du lieu that.
- Da go Impeccable khoi project de giam context/token: xoa `.agents/skills/impeccable`, `.impeccable` va hook `.codex/hooks.json`; code giao dien duoc giu nguyen.
- Da bo sung dinh tuyen test theo URL: `/admin`, `/glv`, `/bdh`, `/tn`, `/ph`; Nginx da co SPA fallback nen co the mo truc tiep tung duong dan.
- Super Admin co the preview ca nam surface; tai khoan BĐH/GLV thong thuong van bi gioi han theo role. TN/PH hien chi cho Super Admin preview cho toi khi co co che truy cap read-only.

- Da thiet ke lai va noi du lieu that cho trang BDH `/bdh`: tong quan thieu nhi/lop/GLV phan cong, canh bao lop thieu GLV, danh sach thieu nhi va bang lop - GLV.
- Trang BDH co tim kiem theo tung nghiep vu, dang xuat, responsive desktop/mobile va chi hien placeholder trung thuc cho bao cao chuyen can chua co endpoint.
- So GLV tren BDH duoc suy ra tu phan cong lop do API tai khoan `/admin/users` hien chi cap quyen cho Super Admin.

- Da hoan thien API diem danh theo lop: `GET /api/attendance/classes`, `GET /api/attendance/classes/{id}` va `PUT /api/attendance/manual`.
- Tai khoan GLV chi lay duoc lop duoc phan cong va backend tu choi thao tac tren lop khac; Super Admin/BDH co the doc cac lop dang hoat dong.
- Quet QR `/api/attendance/scan` da ghi hoac cap nhat ban ghi `Attendances` thay vi chi tra thong tin hoc sinh; diem danh trung ngay/loai duoc upsert an toan.
- Dashboard GLV `/glv` da bo du lieu diem danh demo, tai roster theo lop/ngay va luu danh dau co mat/vang truc tiep vao PostgreSQL.
- Kiem thu session API: login `200`, endpoint attendance tra 6 lop, Khai Tam 1A tra 24 hoc sinh, logout `204`; khong ghi du lieu diem danh thu vao ho so that.
- Da ap dung quy tac moi: moi GLV chi duoc phan cong toi da mot lop trong cung mot nam hoc. API tu choi xung dot bang HTTP `409`, giao dien vo hieu hoa GLV da thuoc lop khac va hien ro lop dang phu trach.
- QUY TAC TREN DA DUOC THAY THE: nghiep vu chinh thuc la quan he nhieu-nhieu; mot lop co nhieu GLV va mot GLV co the phu trach nhieu lop trong cung nam hoc khi thieu nhan su. Giao dien van hien cac lop GLV dang phu trach nhung khong khoa lua chon.
- Quyen diem danh duoc kiem tra tai backend theo `ClassAssignments`; GLV chi doc va ghi diem danh cho lop minh duoc bo nhiem, khong the vuot quyen bang cach goi API truc tiep.
- Ra soat du lieu cu phat hien Nguyen Phuc Hai Dang dang duoc phan cong dong thoi vao Khai Tam 1A va Khai Tam 1B trong nam hoc 2026-2027; cho quyet dinh lop can giu lai de chuan hoa du lieu.
- Da chuan hoa xung dot cu theo quyet dinh nghiep vu: Nguyen Phuc Hai Dang chi con duoc phan cong tai Khai Tam 1A, da go khoi Khai Tam 1B.
- Trang BDH `/bdh` da co chuc nang doi nhan su tren tung lop: xem GLV kha dung, chon nhieu GLV, chon GLV chinh va khoa nguoi dang phu trach lop khac. BDH va Super Admin deu duoc phep luu phan cong; cac chuc nang quan tri tai khoan van chi danh cho Super Admin.
- Quan ly tai khoan Admin da mo rong cho 4 nhom: BDH, GLV, TN va PH; bo mat khau tam, cho phep Admin tu dat mat khau khi tao tai khoan hoac dat lai mat khau (toi thieu 8 ky tu), dong thoi thu hoi cac phien cu khi doi mat khau.
- Da them role `STUDENT` va `GUARDIAN`, migration `AddStudentGuardianRoles`, va dinh tuyen dang nhap tuong ung toi `/tn` va `/ph`.
- Da tao va kiem thu 4 tai khoan mau `demo.bdh`, `demo.glv`, `demo.tn`, `demo.ph`; tat ca dang nhap dung role va khong bi bat doi mat khau lan dau.
- Dashboard GLV da co muc `Thieu nhi` rieng, hien danh sach va tim kiem cac em theo lop dang duoc phan cong; toi uu thao tac tren dien thoai.
- GLV co the xem trang thai, cap, cap lai, thu hoi, tai PNG va in the QR diem danh cho tung em trong lop minh. Cap lai QR se vo hieu hoa ngay the cu bi mat.
- API quan ly QR chap nhan vai tro TEACHER nhung kiem tra bat buoc `ClassAssignments` va ghi AuditLog; GLV khong the quan ly QR cua hoc sinh ngoai lop minh bang cach goi API truc tiep.
- Danh sach thieu nhi tren dashboard GLV duoc sap xep theo ho ten voi locale tieng Viet.
- Tong quan GLV da thay danh sach nhanh bang bang theo doi chuyen can hom nay; moi em chua co ban ghi mac dinh hien `Vang`, va GLV co the dieu chinh `Co mat / Tre / Vang` ngay tren danh sach.
- Ban ghi chuyen can tra them nguon ghi nhan va `OccurredAt`: QR hien `Da quet QR luc ...`, thay doi thu cong hien `GLV dieu chinh luc ...`; man hinh quet cung thong bao ten va gio quet chinh xac.
- Da them bang lich su bat bien `AttendanceChanges`: moi lan quet QR va moi lan dieu chinh thu cong deu ghi trang thai truoc/sau, nguon, thoi gian va tai khoan thuc hien.
- GLV xem timeline lich su trong Tong quan cua lop duoc phan cong; BDH/Super Admin xem bang lich su theo lop va ngay trong Quan ly chuyen can. Khong co API sua/xoa lich su.
- Quet lai cung QR trong cung ngay khong co cooldown nghiep vu: API tra `alreadyRecorded`, giu nguyen trang thai va gio diem danh goc, dong thoi ghi mot su kien `IsDuplicate` voi thoi diem quet lai de doi chieu; khong ghi de bang chung dau tien.
- Da tao bo sap xep dung chung `utils/vietnameseSort.ts` va ap dung o tang API frontend cung cac danh sach Admin, BDH, GLV: nguoi sap theo ten goi cuoi roi ho ten, lop sap tu nhien co nhan biet so, nam hoc moi truoc, lich su moi nhat truoc. Cac dropdown dung chung du lieu cung giu dung thu tu.
- Chuyen can GLV da tach 2 muc `Thanh Le` (kind 0) va `Giao Ly` (kind 1); quet QR, dieu chinh, thong ke va lich su duoc tai/l uu doc lap theo loai.
- Da them API bao cao chuyen can theo lop va khoang ngay (toi da 53 tuan). BDH/Admin co the chon lop, mot tuan hoac nhieu tuan va xuat XLSX gom ten thanh, ho ten, lop, tuan, TL, GL; trang thai Co mat/Tre duoc danh `x`.
- QR moi duoc luu them payload ma hoa bang ASP.NET Data Protection de GLV/Admin co the mo lai dung ma dang hoat dong va in lai; khoa ma hoa duoc luu trong Docker volume rieng. QR da cap truoc migration can cap lai mot lan do truoc day chi luu hash mot chieu.
- Theo yeu cau demo, da go bo rate limit dang nhap 5 lan/5 phut. Kiem thu 6 lan sai lien tiep deu tra `401` va khong con bi khoa `429`; can khoi phuc co che chong brute-force phu hop truoc khi trien khai chinh thuc tren Internet.
- Da sua dinh tuyen sau dang nhap: neu TN/PH dang nhap tu tab `/admin` hoac URL cua vai tro khac, he thong tu hien dashboard dung vai tro thay vi bao chua duoc cap quyen.
- Da dat lai mat khau demo cho Super Admin va kiem thu lai `superadmin`, `demo.tn`, `demo.ph`; API tra dung cac role `SUPER_ADMIN`, `STUDENT`, `GUARDIAN`.
- Da tach phien kiem thu 5 vai tro bang cac loopback host rieng `127.0.0.1` den `127.0.0.5`; frontend goi API cung origin qua Nginx `/api`, nen cookie cua moi tab khong con ghi de nhau.
- Da them Adminer vao Docker Compose tai `http://localhost:8081` de xem va quan ly PostgreSQL trong moi truong local; khong duoc expose cong cu nay khi trien khai production.
- Da sua loi phan cong GLV do EF Core 8/.NET 10 xu ly `Guid[] Contains` trong truy van xung dot gay HTTP 500; chuyen sang `List<Guid>` va cho frontend hien dung thong bao API thay vi thong bao trung lop chung chung.
- Kiem thu sau sua: phan cong `demo.glv` vao Khai Tam 1B thanh cong, sau do khoi phuc lai trang thai chua phan cong thanh cong.
- Trang BDH da co bo loc ho so thieu nhi theo lop voi lua chon `Tat ca lop`, hien si so tren tung lua chon va empty state khi lop chua co du lieu.
- Da kiem thu quan he nhieu-nhieu bang cach them `demo.glv` dong thoi vao Khai Tam 1A va Khai Tam 1B; ca hai request thanh cong va du lieu phan cong ban dau da duoc khoi phuc chinh xac sau kiem thu.
- Da doi bang mau toan he thong sang kem am + xanh teal tram + xanh than; mau do chi con dung cho loi/nguy hiem. Da ap dung cho dang nhap, Admin, BDH, GLV va TN/PH de giam moi mat khi su dung lau.
- Da nang cap giao dien sang phong cach liquid glass; cac bang du lieu van giu do dac cao de dam bao kha nang doc.
- Da tach bang mau liquid glass theo vai tro: Admin graphite den voi diem nhan xanh bang/tim; BDH indigo; GLV xanh lam-cyan; Thieu nhi lavender; Phu huynh champagne am.
- Da dung Chrome DevTools MCP danh gia truc tiep tai viewport 1536x900 va can chinh lai giao dien: login dung dark glass ro net, Admin giam nut trang gay choi va tang phan cap, BDH/GLV bo mau olive cu o menu active, BDH khong con panel bi keo rong, TN/PH can thang hang brand voi noi dung.
- Da sua loi tron theme trong Admin do `class-management.css` va cac inline style cu: Quan ly lop, modal phan cong, Ho so thieu nhi, thong ke, bang, nut them/import va nut thao tac nay dung dong bo graphite + blue-violet; da xac minh truc tiep bang Chrome DevTools MCP.
- Da hop nhat workspace nghiep vu Admin/BDH: BDH dung chung Ho so thieu nhi, Quan ly lop-GLV, Chuyen can va Bao cao; menu Tai khoan & phan quyen chi hien voi Super Admin. Backend da cho EXECUTIVE tao/sua/xoa lop va quan ly nam hoc. Da them man chuyen can theo lop/ngay va xuat danh sach thieu nhi CSV; kiem thu tai khoan `demo.bdh` doc duoc 1 nam hoc, 6 lop va 6 lop chuyen can.

## 11. Ket luan

### Cap nhat 2026-09-22 - Module diem so giai doan 1

- Da mo rong `Scores` voi mon hoc (`Subject`) va rang buoc duy nhat theo thieu nhi/lop/mon/hoc ky/loai diem.
- Da tao va ap dung migration `AddScoreSubject` len PostgreSQL hien tai.
- Da them API doc sổ diem theo lop/hoc ky va API them, sua, xoa tung diem.
- Diem chi nhan gia tri 0-10; backend kiem tra thieu nhi thuoc lop va trang thai khoa so.
- GLV chi doc/ghi lop trong `ClassAssignments`; Admin va BDH co the doc/ghi cac lop dang hoat dong.
- Moi thao tac luu/xoa diem duoc ghi vao `AuditLogs`.
- Da hoan thien man GLV nhap diem va man Admin/BDH quan ly diem, gom 4 cot: mieng, 15 phut, mot tiet, thi; co tinh trung binh hien thi.
- Backend va frontend build thanh cong; Docker Compose da build/deploy lai; frontend tra 200, API chua dang nhap tra 401.
- Kiem thu bang `demo.bdh`: dang nhap 200, doc 6 lop, doc so diem lop 24 thieu nhi, diem 11 bi backend tu choi 400. Khong ghi diem gia vao du lieu that.
- Viec tiep theo: bo sung lien ket an toan giua tai khoan TN/PH va ho so `Student`, sau do mo API read-only va giao dien bang diem cho TN/PH; tiep theo la endpoint va man Audit Log Admin.

### Cap nhat 2026-09-22 - Giao dien BDH va sua Chuyen can

- Da tach theme theo vai tro tren workspace dung chung: Admin giu graphite toi; BDH dung indigo sang theo anh tham chieu da duyet.
- Da sua man Chuyen can cua Admin/BDH: doc dung mang `students` tu response API thay vi gan ca response vao bang.
- Da dong bo dung enum backend `Present = 0`, sua bo dem co mat, mau trang thai va thao tac danh dau co mat/vang.
- Da them loading state, khoa nut khi dang luu va hien loi API ro rang.
- Frontend build thanh cong va da deploy lai Docker. Kiem thu read-only qua `demo.bdh`: trang `/bdh` tra 200, doc 6 lop va 24 thieu nhi cua lop dau tien.
- Theo quyet dinh nghiep vu moi, menu Chuyen can duoc an khoi workspace Super Admin; GLV thuc hien diem danh, BDH theo doi/dieu chinh. Quyen backend cua Super Admin van duoc giu de can thiep ky thuat khi can.

### Cap nhat 2026-09-22 - QR diem danh mobile

- Da bo cach quet truc tiep `Student.Id`; QR moi co dinh dang versioned `tntt:v1:attendance:<random-token>`, database chi luu SHA-256 hash.
- Da them API xem trang thai, cap/cap lai va thu hoi QR thieu nhi cho Super Admin/BDH. Cap lai tu dong thu hoi QR cu; token tho chi tra ve mot lan.
- Moi thao tac cap/thu hoi QR duoc ghi `AuditLogs`; QR da thu hoi khong the diem danh.
- API quet bat buoc gui lop GLV dang chon, kiem tra quyen `ClassAssignments`, QR con hieu luc va thieu nhi thuoc dung lop.
- Da them nut quan ly QR tren tung ho so thieu nhi: xem trang thai, cap/cap lai, thu hoi, tai PNG va in the.
- Dashboard GLV da co che do `Quet QR` mobile-first va che do `Danh sach` du phong; camera uu tien camera sau, co chong quet lap nhanh va thong bao thanh cong/QR sai/QR thu hoi/sai lop.
- Backend va frontend build thanh cong, Docker da deploy lai. Kiem thu khong ghi du lieu that: endpoint QR chua dang nhap tra 401, BDH doc trang thai QR thanh cong, QR gia bi tu choi 404, trang GLV tra 200.
- Chua trien khai offline queue; camera tren dien thoai production can HTTPS (localhost/loopback van duoc trinh duyet xem la secure context).

Phan code co ban cua TNTT Connect da co backend CRUD hoc sinh, diem danh QR, frontend nhieu dashboard va cau hinh container/deploy. Frontend/backend da build duoc trong qua trinh setup.

Runtime PostgreSQL qua Docker Compose da duoc xac nhan. Uu tien tiep theo la dung phat trien tren luong demo ngau nhien, thiet ke lai nen tang du lieu va xac thuc, sau do trien khai Dashboard Super Admin lam diem bat dau cho toan bo he thong.
