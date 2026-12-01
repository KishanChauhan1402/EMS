using System.ComponentModel.DataAnnotations;

namespace EMS_API.DTOs;

public class CreateUserDto
{
    [Required, StringLength(100)]
    public string Username { get; set; } = "";

    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = "";

    [Required, StringLength(50, MinimumLength = 8)]
    public string Password { get; set; } = "";
}