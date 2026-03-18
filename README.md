# Car Rental System

A web-based car rental system with user authentication, vehicle browsing, and booking functionality.

## Features

- User registration and authentication
- Browse available vehicles
- Car details page with “Book Now”
- Booking flow (create + cancel) and “My Bookings” page
- Admin-only “Add Car” page (role-based access)

## Tech Stack

- **Frontend**: EJS + Bootstrap 5
- **Backend**: Node.js + Express
- **Auth**: Passport.js (session-based)
- **Database**: MongoDB (Mongoose)
- **Containerization**: Docker + Docker Compose

## Setup Instructions

### Prerequisites

- Node.js (v18+ recommended)
- Docker and Docker Compose
- MongoDB (if running locally without Docker)

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/car-rental-system.git
   cd car-rental-system
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create your `.env` file:
   - Copy `.env.example` to `.env`
   - Update values as needed

4. Run locally (without Docker):
   ```
   npm start
   ```

5. Access the application at `http://localhost:3000`

## Deployment

### Quick start with Docker

1. Ensure Docker and Docker Compose are installed.
2. Create `.env` (see `.env.example`). For Docker Compose you typically want:
   - `MONGODB_URI=mongodb://mongo:27017/car_rental`
3. Start the stack:
   ```
   docker compose up -d --build
   ```
4. Open `http://localhost:3000`

### Deploy with Jenkins

This repo includes a `Jenkinsfile` pipeline that:
- Installs dependencies, audits, builds the Docker image
- Validates the app with `docker compose up -d` and a health check
- Deploys the stack on `develop` and `main` via `docker compose`

Steps:
1. Install Jenkins on a server with Docker access and open port 3000.
2. Create a Pipeline job “from SCM” pointing at your GitHub repo.
3. Add a `.env` next to `docker-compose.yml` (see `.env.example`).
4. Run the pipeline. On success, the app is available at `http://<server-ip>:3000`.

### GitHub

1. Create a new empty repository.
2. From project root:
   ```
   git init
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git add .
   git commit -m "Initial commit"
   git push -u origin main
   ```

## Notes

- **Static assets**: put images in `public/img/` and reference them as `/images/<file>` in EJS.
- **Admin role**: set a user’s `role` to `ADMIN` in MongoDB to access admin routes.

## License

MIT