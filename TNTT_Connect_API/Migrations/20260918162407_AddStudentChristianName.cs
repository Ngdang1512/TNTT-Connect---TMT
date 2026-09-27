using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TNTT_Connect_API.Migrations
{
    /// <inheritdoc />
    public partial class AddStudentChristianName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ChristianName",
                table: "Students",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ChristianName",
                table: "Students");
        }
    }
}
