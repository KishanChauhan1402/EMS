/* =====================================================================
   EMSDB - Employee Management System
   Run this whole script once in SQL Server Management Studio (SSMS).
   It is safe to run again: existing objects are not recreated.
   The 'admin' login user is created automatically when the API starts.
   ===================================================================== */

IF DB_ID(N'EMSDB') IS NULL
    CREATE DATABASE EMSDB;
GO

USE EMSDB;
GO

/* ---------- Users table (login) ---------- */
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users
    (
        Id            INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
        Username      VARCHAR(100) NOT NULL CONSTRAINT UQ_Users_Username UNIQUE,
        Email         VARCHAR(150) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
        PasswordHash  VARCHAR(MAX) NOT NULL,
        IsActive      BIT          NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
        CreatedDate   DATETIME     NOT NULL CONSTRAINT DF_Users_CreatedDate DEFAULT GETDATE()
    );
END
GO

/* ---------- Employees table ---------- */
IF OBJECT_ID(N'dbo.Employees', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Employees
    (
        Id            INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Employees PRIMARY KEY,
        EmployeeName  VARCHAR(150)  NOT NULL,
        Email         VARCHAR(150)  NOT NULL,
        MobileNumber  VARCHAR(15)   NOT NULL,
        Department    VARCHAR(100)  NOT NULL,
        Designation   VARCHAR(100)  NOT NULL,
        JoiningDate   DATE          NOT NULL,
        Address       VARCHAR(500)  NULL,
        Gender        VARCHAR(10)   NULL,
        Salary        DECIMAL(12,2) NULL CONSTRAINT CK_Employees_Salary CHECK (Salary > 0),
        IsDeleted     BIT           NOT NULL CONSTRAINT DF_Employees_IsDeleted DEFAULT 0,
        CreatedDate   DATETIME      NOT NULL CONSTRAINT DF_Employees_CreatedDate DEFAULT GETDATE(),
        ModifiedDate  DATETIME      NULL
    );
END
GO

/* ---------- No duplicate email among active employees (soft-deleted emails can be reused) ---------- */
IF NOT EXISTS (SELECT 1 FROM sys.indexes
               WHERE name = N'UX_Employees_Email_Active' AND object_id = OBJECT_ID(N'dbo.Employees'))
    CREATE UNIQUE INDEX UX_Employees_Email_Active
    ON dbo.Employees (Email)
    WHERE IsDeleted = 0;
GO

/* ---------- Sample employees (inserted only if the table is empty) ---------- */
IF NOT EXISTS (SELECT 1 FROM dbo.Employees)
BEGIN
    INSERT INTO dbo.Employees
        (EmployeeName, Email, MobileNumber, Department, Designation, JoiningDate, Gender, Salary)
    VALUES
        ('Rahul Patel', 'rahul@example.com', '9876543210', 'IT',      'Software Developer', '2026-01-15', 'Male',   35000),
        ('Priya Shah',  'priya@example.com', '9876543211', 'HR',      'HR Executive',       '2026-02-10', 'Female', 30000),
        ('Amit Mehta',  'amit@example.com',  '9876543212', 'Finance', 'Accountant',         '2026-03-05', 'Male',   32000);
END
GO

/* ---------- Check ---------- */
SELECT * FROM dbo.Employees;
SELECT Id, Username, Email, IsActive FROM dbo.Users;  -- empty until the API runs once; then 'admin' appears
GO
