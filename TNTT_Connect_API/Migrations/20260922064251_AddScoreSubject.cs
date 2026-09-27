using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TNTT_Connect_API.Migrations
{
    /// <inheritdoc />
    public partial class AddScoreSubject : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Scores_StudentId",
                table: "Scores");

            migrationBuilder.AddColumn<string>(
                name: "Subject",
                table: "Scores",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_Scores_StudentId_ClassGroupId_Subject_Semester_AssessmentTy~",
                table: "Scores",
                columns: new[] { "StudentId", "ClassGroupId", "Subject", "Semester", "AssessmentType" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Scores_StudentId_ClassGroupId_Subject_Semester_AssessmentTy~",
                table: "Scores");

            migrationBuilder.DropColumn(
                name: "Subject",
                table: "Scores");

            migrationBuilder.CreateIndex(
                name: "IX_Scores_StudentId",
                table: "Scores",
                column: "StudentId");
        }
    }
}
