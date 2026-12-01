using System.ComponentModel.DataAnnotations;

namespace EMS_API.DTOs;

public class EmployeeDto
{
    [Required, StringLength(150)]
    public string EmployeeName { get; set; } = "";

    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = "";

    [Required, RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Enter a valid 10-digit mobile number")]
    public string MobileNumber { get; set; } = "";

    [Required, StringLength(100)]
    public string Department { get; set; } = "";

    [Required, StringLength(100)]
    public string Designation { get; set; } = "";

    [Required]
    public DateTime? JoiningDate { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(10)]
    public string? Gender { get; set; }

    [Range(0.01, 9999999999.99)]
    public decimal? Salary { get; set; }
}