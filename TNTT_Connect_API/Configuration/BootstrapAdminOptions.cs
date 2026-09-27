namespace TNTT_Connect_API.Configuration;

public sealed class BootstrapAdminOptions
{
    public const string SectionName = "BootstrapAdmin";

    public string UserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = "Super Admin";
    public string Password { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
}
