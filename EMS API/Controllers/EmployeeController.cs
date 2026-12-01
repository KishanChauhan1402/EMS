using Microsoft.AspNetCore.Authorization;
using EMS_API.Data;
using EMS_API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS_API.DTOs;

namespace EMS_API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class EmployeeController : ControllerBase
{
    private readonly AppDbContext _db;
    public EmployeeController(AppDbContext db) => _db = db;

    [HttpGet("GetAllEmployees")]
    public async Task<IActionResult> GetAll() =>
        Ok(await _db.Employees.Where(e => !e.IsDeleted).ToListAsync());

    [HttpGet("GetEmployeeById/{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var emp = await Find(id);
        return emp == null ? NotFound("Employee not found") : Ok(emp);
    }

    [HttpPost("AddEmployee")]
    public async Task<IActionResult> Add(EmployeeDto dto)
    {
        if (await EmailExists(dto.Email, 0)) return Conflict("Email already exists");

        var emp = new Employee();
        Copy(dto, emp);
        _db.Employees.Add(emp);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Employee added", id = emp.Id });
    }

    [HttpPut("UpdateEmployee/{id}")]
    public async Task<IActionResult> Update(int id, EmployeeDto dto)
    {
        var emp = await Find(id);
        if (emp == null) return NotFound("Employee not found");
        if (await EmailExists(dto.Email, id)) return Conflict("Email already exists");

        Copy(dto, emp);
        emp.ModifiedDate = DateTime.Now;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Employee updated" });
    }

    [HttpDelete("DeleteEmployee/{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var emp = await Find(id);
        if (emp == null) return NotFound("Employee not found");

        emp.IsDeleted = true;
        emp.ModifiedDate = DateTime.Now;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Employee deleted" });
    }

    private Task<Employee?> Find(int id) =>
        _db.Employees.FirstOrDefaultAsync(e => e.Id == id && !e.IsDeleted);

    private Task<bool> EmailExists(string email, int id) =>
        _db.Employees.AnyAsync(e => e.Email == email && e.Id != id && !e.IsDeleted);

    private static void Copy(EmployeeDto d, Employee e)
    {
        e.EmployeeName = d.EmployeeName;
        e.Email = d.Email;
        e.MobileNumber = d.MobileNumber;
        e.Department = d.Department;
        e.Designation = d.Designation;
        e.JoiningDate = d.JoiningDate!.Value;
        e.Address = d.Address;
        e.Gender = d.Gender;
        e.Salary = d.Salary;
    }
}