using System.ComponentModel.DataAnnotations;

namespace EMS_API.DTOs
{
    public class LoginDto
    {
        [Required, StringLength(150)]
        public string Username { get; set; } = "";
        [Required, StringLength(150)]
        public string Password { get; set; } = "";
    }
}
