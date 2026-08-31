# Task Manager RESTful API (Practical 4)

A modular, robust, and clean Task Management RESTful backend server built with **Node.js** and **Express.js**. This project features a full middleware pipeline including request logging, content-type checks, route-specific parameters validation, custom 404 route handling, and centralized global error handling. It also provides a sleek, professional light/dark client dashboard for UI interaction.

---

## Technical Concept Q&A

### 1. Why must the error handling middleware be defined last in the middleware chain?
Express executes middlewares sequentially in the order they are defined. For a middleware to catch an error, it must be placed *after* the routes and middlewares that might throw or forward that error.
When an error is thrown or passed via `next(err)`, Express skips all remaining standard middlewares and routes, jumping directly to the first middleware that accepts exactly four arguments: `(err, req, res, next)`. If the error handler is defined *before* a route, it cannot catch errors occurring in that route because Express has already passed it in the chain.

### 2. What is the difference between `app.use()` and a route-specific middleware?
*   **`app.use()` (Global Middleware):** Standard global middleware registered using `app.use()` is mounted on the main application lifecycle. It runs for *every* incoming request matching the path filter (defaulting to `/` if unspecified), regardless of the HTTP method (e.g., logger, JSON parsers, static file servers).
*   **Route-Specific Middleware:** A route-specific middleware is injected directly into individual route definitions (e.g., `router.get('/:id', validateTaskId, controller)`). It runs *only* when that specific route is matched, allowing targeted operations (like ID format checks, request body validation, or authorization guards) to run only where necessary.

### 3. Why is it considered bad practice to send raw error stack traces to the client?
Exposing raw stack traces (e.g., filenames, line numbers, server file paths, database queries, and third-party library names) represents a major security vulnerability:
*   **Information Disclosure:** Attackers can study the stack trace to understand the internal directory structure, server environment details, dependencies, and database schemas.
*   **Targeted Exploitation:** Knowing precise package names and versions helps attackers search for known CVE exploits (Common Vulnerabilities and Exposures) matching those library versions.
*   **User Experience:** Stack traces are unreadable and confusing for end-users. A clean, generic JSON error message (e.g., `{"error": "Internal Server Error"}`) provides a secure and professional user experience.

---

## API Documentation

All API requests expect headers and respond with formats detailed below.

### Task Object Schema
```json
{
  "id": 1,
  "title": "Design API Architecture",
  "description": "Outline the data models, middleware pipeline, and routing flow.",
  "completed": true,
  "createdAt": "2026-08-31T08:50:00.000Z"
}
```

### Endpoints

#### 1. Retrieve All Tasks
*   **Route:** `GET /api/tasks`
*   **Response:** `200 OK`
*   **Payload:** Array of Task objects.

#### 2. Retrieve Task by ID
*   **Route:** `GET /api/tasks/:id`
*   **Middleware validation:** Route ID format validation (`validateTaskId`).
*   **Response:** `200 OK` (success) or `404 Not Found` / `400 Bad Request` (invalid format).

#### 3. Create Task
*   **Route:** `POST /api/tasks`
*   **Headers:** `Content-Type: application/json` (Required - validated by `validateJsonHeaders`)
*   **Payload:** `{ "title": "Required string", "description": "Optional string" }`
*   **Response:** `201 Created` or `400 Bad Request` (missing title) or `415 Unsupported Media Type` (missing JSON content-type header).

#### 4. Update Task
*   **Route:** `PUT /api/tasks/:id`
*   **Headers:** `Content-Type: application/json` (Required - validated by `validateJsonHeaders`)
*   **Middleware validation:** Route ID format validation (`validateTaskId`).
*   **Payload:** `{ "title": "Optional", "description": "Optional", "completed": true|false }`
*   **Response:** `200 OK` or `400 Bad Request` (validation failed) or `404 Not Found` (task doesn't exist).

#### 5. Delete Task
*   **Route:** `DELETE /api/tasks/:id`
*   **Middleware validation:** Route ID format validation (`validateTaskId`).
*   **Response:** `200 OK` or `404 Not Found`.

---

## Project Structure
```
task-manager-api/
├── middlewares/
│   ├── logger.js          # Global request logging middleware
│   ├── validators.js      # Global JSON type validation & route ID format validation
│   └── errorHandler.js    # 404 route fallback & global error handlers
├── routes/
│   └── tasks.js           # CRUD routes & task repository controller
├── public/
│   ├── index.html         # Sleek frontend UI workspace
│   ├── style.css          # Premium layout styling
│   └── app.js             # Client API service and logger dashboard
├── server.js              # Server entry point, pipeline configuration
├── package.json           # Project configurations and scripts
└── README.md              # Documentation and concept answers
```

---

## Setup & Running Locally

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Start the server:**
    ```bash
    npm start
    ```

3.  **Access Workspace Client:**
    Open `http://localhost:5000` in your web browser.
