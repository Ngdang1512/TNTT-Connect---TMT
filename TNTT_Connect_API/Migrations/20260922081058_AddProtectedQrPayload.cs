using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TNTT_Connect_API.Migrations
{
    /// <inheritdoc />
    public partial class AddProtectedQrPayload : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ProtectedPayload",
                table: "QrCredentials",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ProtectedPayload",
                table: "QrCredentials");
        }
    }
}
