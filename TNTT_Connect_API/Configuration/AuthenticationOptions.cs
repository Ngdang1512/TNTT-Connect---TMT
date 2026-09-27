namespace TNTT_Connect_API.Configuration;

public sealed class AuthenticationOptions
{
    public const string SectionName = "Authentication";

    public string CookieName { get; set; } = "tntt_session";
    public int SessionHours { get; set; } = 12;
    public bool RequireSecureCookie { get; set; } = true;
}
