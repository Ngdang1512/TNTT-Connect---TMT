FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["TNTT_Connect_API/TNTT_Connect_API.csproj", "TNTT_Connect_API/"]
RUN dotnet restore "TNTT_Connect_API/TNTT_Connect_API.csproj"

COPY . .
WORKDIR "/src/TNTT_Connect_API"
RUN dotnet publish "TNTT_Connect_API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TNTT_Connect_API.dll"]
