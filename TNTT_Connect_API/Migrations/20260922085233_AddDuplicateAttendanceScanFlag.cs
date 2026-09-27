using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TNTT_Connect_API.Migrations
{
    /// <inheritdoc />
    public partial class AddDuplicateAttendanceScanFlag : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsDuplicate",
                table: "AttendanceChanges",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsDuplicate",
                table: "AttendanceChanges");
        }
    }
}
