# EngageTrack 2.0

EngageTrack 2.0 is a web application designed to help students and lecturers monitor group project progress and individual engagement. It provides progress reports, engagement tracking and notifications to help identify potential issues within student teams.

The application is built using **Next.js, TypeScript, React, Bootstrap and MySQL**, with **Docker** used to manage the development environment.

## Technologies Used

- **Frontend:** Next.js, React, TypeScript, Bootstrap
- **Backend:** Next.js API Routes
- **Database:** MySQL 8.4
- **Authentication:** Password hashing and session management
- **Containerisation:** Docker and Docker Compose

## Getting Started

### Prerequisites

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Configure Environment Variables

Create a file named `.env.local` in the root directory of the project.

Use the following template:

```env
DB_HOST=db
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=engagetrack
```

Replace `your_password` with the database password configured in your Docker Compose file.

**Important:** When running the application through Docker Compose, `DB_HOST` must be set to `db`, as this is the database service name in `docker-compose.yml`.

### 3. Start the Application Using Docker

Make sure Docker Desktop is running.

Open a terminal in the project directory and execute:

```bash
docker compose up --build
```

This will:

- Build the Next.js application container.
- Start the MySQL database container.
- Configure the connection between the application and database.
- Start the development server.

### 4. Access the Application

Once the containers have started, open your browser and navigate to:

[http://localhost:3000](http://localhost:3000)

The application should now be running.

### 5. Stopping the Application

To stop the running containers, execute:

```bash
docker compose down
```

To stop the containers and remove the database volume (this permanently deletes the database data), execute:

```bash
docker compose down -v
```

## Running Without Docker (Optional)

If you prefer to run the application locally without Docker:

1. Install the project dependencies:

```bash
npm install
```

2. Update `.env.local` to use your local MySQL configuration:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=engagetrack
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

Make sure your local MySQL server is running and the database has been created.

## Database

The project uses MySQL 8.4 to store application data.

The database is configured through Docker Compose, with the database initialisation scripts located in:

```text
database/init/
```

Docker uses a persistent volume to retain database data between container restarts.

## Project Structure

```text
project/
├── database/
│   └── init/
├── src/
│   ├── app/
│   ├── backend/
│   └── components/
├── .env.local
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

## Learn More

For more information about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [MySQL Documentation](https://dev.mysql.com/doc/)

