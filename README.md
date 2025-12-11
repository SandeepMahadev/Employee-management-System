# Employee Management System

This project is a full-stack CRUD application for managing employees with a polished UI. The frontend is built with vanilla HTML/CSS/JS and the backend uses Node.js, Express, and MongoDB (via Mongoose).

## Prerequisites

- Node.js 18+
- npm 9+
- A running MongoDB instance (local or hosted)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root:
   ```bash
   MONGODB_URI=mongodb://localhost:27017/employee_management
   PORT=5000
   ```
   Replace the connection string if you are using a hosted MongoDB cluster.

## Development

Start the Express server (serves the API and static frontend):

```bash
npm run start
```

The app will be available at [http://localhost:5000](http://localhost:5000).

For automatic restarts during development:

```bash
npm run dev
```

## Features

- Create, read, update, and delete employees stored in MongoDB.
- Search and filter employees by name, department, designation, or status.
- Responsive, modern UI built with vanilla technologies.

## API

| Method | Endpoint              | Description                |
| ------ | --------------------- | -------------------------- |
| GET    | `/api/employees`      | List employees (supports `search` and `status` query params) |
| POST   | `/api/employees`      | Create a new employee      |
| PUT    | `/api/employees/:id`  | Update an existing employee|
| DELETE | `/api/employees/:id`  | Delete an employee         |

All request/response bodies are JSON.


