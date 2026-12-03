# Employee Management System (EMS)

A full-stack CRUD application with login authentication.

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | ASP.NET Core Web API (.NET 10), Entity Framework Core |
| Database | SQL Server |
| Authentication | JWT, passwords hashed with BCrypt |

**Features:** login / logout, employee list with search, add, view, edit, and soft delete (the row stays in the database with `IsDeleted = 1`).

---

## 1. Prerequisites

Install these first:

1. [.NET 10 SDK](https://dotnet.microsoft.com/download) (check with `dotnet --version`)
2. [Node.js LTS](https://nodejs.org) (check with `node -v`)
3. SQL Server (Express edition is fine) and SQL Server Management Studio (SSMS)
4. Git
5. Optional: Visual Studio 2022+ (for the API), Postman (for API testing)

---

## 2. Get the code

```bash
git clone https://github.com/KishanChauhan1402/EMS.git
cd EMS
```

---

## 3. Set up the database

1. Open **SSMS** and connect to your SQL Server. Note the **server name** shown in the connect window (for example `localhost\SQLEXPRESS` or `(localdb)\MSSQLLocalDB`).
2. Open `database/EMSDB_Script.sql` (File > Open > File).
3. Click **Execute** (F5).

This creates the `EMSDB` database, the `Users` and `Employees` tables, a unique-email index and 3 sample employees. It is safe to run more than once.

---

## 4. Configure the API

Open `EMS API/appsettings.json` and change the **server name** in the connection string to your own:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=YOUR_SERVER_NAME;Database=EMSDB;Trusted_Connection=True;TrustServerCertificate=True"
}
```

Examples: `Server=localhost\\SQLEXPRESS;...` (a backslash is written as `\\` in JSON) or `Server=(localdb)\\MSSQLLocalDB;...`.

The `Jwt:Key` value is the secret used to sign login tokens. It must be at least 32 characters. For a real deployment, use your own secret.

---

## 5. Run the API

First trust the local HTTPS certificate (one time only):

```bash
dotnet dev-certs https --trust
```

Then start the API:

```bash
cd "EMS API"
dotnet run --launch-profile https
```

Or open `EMS API/EMS API.slnx` in Visual Studio and press **F5**.

The API runs at **https://localhost:7235**. Swagger is at **https://localhost:7235/swagger**.

On its first start, the API creates the login user **admin** automatically.

---

## 6. Run the frontend

Open a **second terminal** and keep the API running:

```bash
cd ems-client
npm install
npm run dev
```

Open **http://localhost:5173** in the browser.

> The frontend expects the API at `https://localhost:7235` (set in `ems-client/src/api.ts`) and the API allows the frontend at `http://localhost:5173` (CORS, set in `EMS API/Program.cs`). If you change a port, change both places.

---

## 7. Log in

| Username | Password |
|---|---|
| `admin` | `Admin@123` |

This is a sample account for local testing. Change it for any real use.

---

## 8. API list

All endpoints except `Login` need the header `Authorization: Bearer <token>`.

| # | API | Method | URL | Purpose |
|---|---|---|---|---|
| 1 | Login | POST | `/api/Auth/Login` | Authenticate and get a JWT |
| 2 | GetAllEmployees | GET | `/api/Employee/GetAllEmployees` | List active employees |
| 3 | GetEmployeeById | GET | `/api/Employee/GetEmployeeById/{id}` | Get one active employee |
| 4 | AddEmployee | POST | `/api/Employee/AddEmployee` | Create an employee |
| 5 | UpdateEmployee | PUT | `/api/Employee/UpdateEmployee/{id}` | Update an employee |
| 6 | DeleteEmployee | DELETE | `/api/Employee/DeleteEmployee/{id}` | Soft delete (`IsDeleted = 1`) |
| 7 | CreateUser | POST | `/api/Auth/CreateUser` | Create another login user (needs a token) |

### Test with Postman

1. Import `postman/EMS_API.postman_collection.json`.
2. Run **1. Login**. It saves the token automatically.
3. Run the other requests in order. Run **3. AddEmployee** before 4, 5 and 6, so the new employee's id is saved.

---

## 9. Database

| Table | Purpose |
|---|---|
| `Users` | Login accounts (`Id`, `Username`, `Email`, `PasswordHash`, `IsActive`, `CreatedDate`) |
| `Employees` | Employee records, with `IsDeleted` for soft delete |

The two tables are not related, so there is no foreign key. Deleted employees stay in the table. Check them with:

```sql
SELECT * FROM EMSDB.dbo.Employees WHERE IsDeleted = 1;
```

---

## 10. Project structure

```text
EMS
├── EMS API/           ASP.NET Core Web API (Controllers, DTOs, Data, Models)
├── ems-client/        React frontend (src/pages: Login, Employees, EmployeeForm)
├── database/          EMSDB_Script.sql
├── postman/           EMS_API.postman_collection.json
└── docs/screenshots/  Application screenshots
```

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| API stops at start with "A network-related or instance-specific error" | The server name in `appsettings.json` is wrong, or SQL Server is not running. Run the database script first. |
| Login page says "Cannot connect to the API" | The API is not running, or the HTTPS certificate is not trusted. Run `dotnet dev-certs https --trust`, restart the browser, and open https://localhost:7235/swagger once. |
| Browser shows a CORS error | The frontend must run at `http://localhost:5173`. |
| `Invalid username or password` | Start the API once so `admin` is created, then use `admin` / `Admin@123`. |
| `npm install` fails | Check that `node -v` works, then try again. |
