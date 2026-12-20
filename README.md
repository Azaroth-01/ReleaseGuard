<div align="center">

# ReleaseGuard

**Deployment Readiness & Change Management Platform**

*Ship changes with visibility, accountability, and confidence.*

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Zod](https://img.shields.io/badge/Validation-Zod-3E67B1)

</div>

---

**ReleaseGuard** is a MERN stack web application designed to streamline deployment readiness and change management. It provides a centralized platform where developers can register services, create deployment requests, complete readiness checklists, and submit changes for approval.

Administrators can review deployment requests, approve or reject changes, oversee simulated deployment execution, and track every important activity through an audit trail. The project demonstrates how a structured approval workflow, role-based access control, and audit logging improve visibility and accountability in software release management.

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Application Architecture](#application-architecture)
- [Backend Structure](#backend-structure)
- [Deployment Lifecycle](#deployment-lifecycle)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Application Workflow](#application-workflow)
- [Screenshots and Demonstration](#screenshots-and-demonstration)
- [AI-Assisted Development Experience – Code0](#ai-assisted-development-experience--code0)
- [Future Enhancements](#future-enhancements)
- [License](#license)

---

## Features

1. **Authentication and Role-Based Access Control**
   - User registration and login.
   - JWT-based authentication.
   - Password hashing using `bcrypt`.
   - Two application roles: **Developer** and **Admin**.
   - Protected API endpoints and role-specific functionality.

2. **Service Registry**
   - Register and manage software services.
   - Store service descriptions and repository URLs.
   - Configure supported deployment environments.
   - Restrict developers to managing their own services.
   - Allow administrators to oversee registered services.

3. **Deployment Management**
   - Create deployment requests for registered services.
   - Specify version, environment, release notes, and scheduled deployment time.
   - View deployment details and track deployment status.
   - Maintain deployment ownership and history.

4. **Deployment Readiness Checklist**
   - Each deployment includes mandatory readiness checks:
     - Code changes reviewed.
     - Automated tests passed.
     - Rollback plan prepared.
     - Monitoring and alerts verified.
   - All mandatory checks must be completed before a deployment can be submitted for approval.

5. **Approval Workflow**
   - Submit deployment requests for administrative review.
   - Administrators can approve or reject requests.
   - Prevent developers from approving their own deployments.
   - Record approval decisions, comments, approvers, and approval cycles.
   - Support resubmission after rejection while retaining previous approval history.

6. **Simulated Deployment Execution**
   - Start execution only after approval.
   - Track deployments in progress.
   - Record successful or failed outcomes.
   - Store execution timestamps and completion notes.

   > [!NOTE]
   > Execution is simulated within the application; it does not deploy software to actual infrastructure.

7. **Audit Logging**
   - Record important deployment activities.
   - Track deployment creation, checklist updates, submissions, approvals, rejections, and execution outcomes.
   - Associate each event with the responsible user and timestamp.
   - View deployment-specific audit history.
   - Provide administrators with a centralized audit log and filtering capabilities.

8. **Dashboard**
   - View deployment statistics.
   - Track successful, failed, and pending deployments.
   - Monitor registered services.
   - View recent deployments and activity.

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (React 19), Vite |
| **Styling** | Tailwind CSS (Tailwind CSS 4) |
| **Routing** | React Router (React Router 7) |
| **UI Icons** | Lucide React |
| **Data Visualization** | Recharts |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB |
| **ODM** | Mongoose |
| **Authentication** | JSON Web Tokens (JWT) |
| **Password Security** | bcrypt |
| **Validation** | Zod |
| **HTTP Client** | Axios |

---

## Application Architecture

ReleaseGuard follows a client-server architecture with a React frontend, an Express REST API, and MongoDB for persistent data storage.

```text
                  ┌─────────────────────────┐
                  │       React Client      │
                  │                         │
                  │  Dashboard              │
                  │  Service Registry       │
                  │  Deployments            │
                  │  Approval Management    │
                  │  Audit History          │
                  └────────────┬────────────┘
                               │
                         HTTP / REST API
                               │
                  ┌────────────▼────────────┐
                  │    Express.js Server    │
                  │                         │
                  │  Authentication         │
                  │  Authorization          │
                  │  Request Validation     │
                  │  Controllers            │
                  │  Business Logic         │
                  │  Audit Logging          │
                  └────────────┬────────────┘
                               │
                         Mongoose ODM
                               │
                  ┌────────────▼────────────┐
                  │        MongoDB          │
                  │                         │
                  │  Users                  │
                  │  Services               │
                  │  Deployments            │
                  │  Audit Logs             │
                  └─────────────────────────┘
```

---

## Backend Structure

The backend is organized into separate modules to maintain separation of concerns:

- **Models**: MongoDB schemas and data relationships.
- **Controllers**: Request handling and business logic.
- **Routes**: REST API endpoint definitions.
- **Middleware**: Authentication, authorization, and request processing.
- **Validators**: Request validation using Zod.
- **Services**: Reusable operations such as audit log creation.

---

## Deployment Lifecycle

```text
Draft
  │
  ▼
Readiness Checklist
  │
  ▼
Pending Approval
  │
  ├──────────────► Rejected
  │                    │
  │                    └──► Update and Resubmit
  │
  ▼
Approved
  │
  ▼
In Progress
  │
  ├──────────────► Successful
  │
  └──────────────► Failed
```

---

## Project Structure

```text
ReleaseGuard/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.js
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js (LTS recommended)
- npm
- MongoDB local installation or MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ReleaseGuard
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

### 3. Start the Backend

```bash
npm run dev
```

The backend should be available at: `http://localhost:5000`

### 4. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start the Frontend

```bash
npm run dev
```

The Vite development server should be available at: `http://localhost:5173`

### 6. Access the Application

Open `http://localhost:5173` in your browser and register an account.

> [!IMPORTANT]
> Public registration creates a **Developer** account. An **Admin** account must be provisioned separately for administrative workflows.

---

## Application Workflow

1. Register and log in as a developer.
2. Register a software service.
3. Create a deployment request for that service.
4. Complete all mandatory readiness checklist items.
5. Submit the deployment for approval.
6. Log in as an administrator and review the pending request.
7. Approve or reject the deployment.
8. For approved deployments, start simulated execution.
9. Record the execution outcome.
10. Review the deployment's audit history.

---
## Screenshots

### Dashboard
![Dashboard](./docs/screenshots/Dashboard.png)

### Service Registry
![Services](docs/screenshots/ServiceCreation.png)

### Deployment Management
![Deployments](docs/screenshots/Deployments.png)

### Deployment Details
![Deployment Details](docs/screenshots/DeploymentCreation.png)

### Approval Management
![Approvals](docs/screenshots/Approvals.png)

### Audit History
![Audit History](docs/screenshots/AuditLogs.png)

## AI-Assisted Development Experience – Code0

**Code0 (CodeZero)** was used as an AI-assisted development tool during the development of ReleaseGuard. The tool helped accelerate development by assisting with codebase understanding, architecture planning, component generation, implementation suggestions, and debugging.

Rather than relying blindly on generated code, the development process involved reviewing proposed changes, understanding the implementation, correcting issues, and validating functionality through API testing and application workflows.

### Specific Tasks Where Code0 Was Used

1. **Project Architecture and Planning**
   - Assisted with understanding the project structure and organizing the frontend and backend.
   - Helped plan the separation of components, routes, controllers, models, and middleware.
2. **Frontend Configuration**
   - Assisted with configuring the Vite and Tailwind CSS frontend environment.
   - Helped establish the initial React application structure.
3. **Reusable UI Components**
   - Assisted in generating the shared application layout, including `Sidebar.jsx`, `Topbar.jsx`, and `AppLayout.jsx`.
   - Helped implement responsive navigation and layout integration.
4. **Application Routing**
   - Assisted with setting up React Router navigation and integrating the shared application layout with application pages.
5. **Debugging and Code Review**
   - Used AI assistance to investigate implementation issues and review proposed fixes.
   - Verified functionality independently through API testing, database checks, and end-to-end application workflows.

### Key Learning

Using an AI coding assistant demonstrated that AI can accelerate software development, but generated code still requires engineering judgment. Understanding the code, reviewing architectural decisions, validating API behavior, testing database operations, and reproducing fixes were important parts of the development process.

---

## Future Enhancements

- Integration with actual CI/CD pipelines.
- Automated deployment execution.
- Integration with cloud infrastructure providers.
- Real-time deployment monitoring.
- Notification system for approval updates.
- More advanced deployment analytics.

---


