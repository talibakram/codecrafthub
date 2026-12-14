# CodeCraftHub

Personal learning goal tracker API built with **Node.js** and **Express**. The application allows developers to create, view, update, and delete courses they want to learn.

Course data is stored in a local `courses.json` file, so no database is required.

---

## Table of Contents

1. [Project Overview](#-project-overview)
2. [Features](#-features)
3. [Requirements](#-requirements)
4. [Project Structure](#-project-structure)
5. [Installation](#-installation)
6. [How to Run the Application](#-how-to-run-the-application)
7. [Course Data Format](#-course-data-format)
8. [API Documentation](#-api-documentation)
   - [Create a Course](#1-create-a-course)
   - [Get All Courses](#2-get-all-courses)
   - [Get a Specific Course](#3-get-a-specific-course)
   - [Update a Course](#4-update-a-course)
   - [Delete a Course](#5-delete-a-course)
9. [Validation Errors](#-validation-errors)
10. [HTTP Status Codes](#-http-status-codes)
11. [Troubleshooting](#-troubleshooting)

---

## 📌 Project Overview

CodeCraftHub provides a simple REST API for tracking learning courses.

Each course contains:

- An automatically generated numeric ID
- Course name
- Course description
- Target completion date
- Current learning status
- Automatically generated creation timestamp

The application runs on port `5000` by default.

## ✨ Features

- Create a new course
- Retrieve all courses
- Retrieve a specific course by ID
- Update an existing course
- Delete a course
- Store data in a local JSON file
- Automatically create `courses.json` if it does not exist
- Validate required fields
- Validate course status values
- Validate dates using the `YYYY-MM-DD` format
- Return helpful error messages
- Handle file read and write errors

## ⚙️ Requirements

Make sure you have the following installed:

- Node.js version 14 or later
- npm

### Check Installed Versions

```bash
node --version
npm --version
```

## 📁 Project Structure

```text
codecrafthub/
├── app.js
├── package.json
├── courses.json
└── README.md
```

The `courses.json` file is created automatically when the application starts or when the first request is made.

## 🚀 Installation

Follow these steps to set up the project locally.

### 1. Clone or Download the Project

```bash
git clone <your-repository-url>
cd codecrafthub
```

Alternatively, create a new project directory:

```bash
mkdir codecrafthub
cd codecrafthub
```

### 2. Install Dependencies

```bash
npm install
```

This installs Express based on the dependencies listed in `package.json`.

### 3. Confirm the Project Files

Make sure the project contains:

- `app.js`
- `package.json`
- `README.md`

You do not need to create `courses.json` manually. The application creates it automatically if it does not exist.

## ▶️ How to Run the Application

Start the server using the npm start script:

```bash
npm start
```

You should see a message similar to:

```text
CodeCraftHub API is running at http://localhost:5000
```

The API is now available at:

```text
http://localhost:5000
```

To stop the server, press:

```text
Ctrl + C
```

## 📋 Course Data Format

A course uses the following format:

```json
{
  "id": 1,
  "name": "REST API Fundamentals",
  "description": "Learn HTTP methods, routing, and status codes.",
  "target_date": "2026-12-31",
  "status": "Not Started",
  "created_at": "2026-12-14T10:30:00.000Z"
}
```

### Allowed Course Status Values

The `status` field must be one of the following values:

- `Not Started`
- `In Progress`
- `Completed`

### Target Date Format

The `target_date` field must use this format:

```text
YYYY-MM-DD
```

For example:

```text
2026-12-31
```

---

# 📚 API Documentation

**Base URL:**

```text
http://localhost:5000/api/courses
```

The following endpoints are available for managing learning courses.

## 1. Create a Course

Creates a new course.

**Endpoint:**

```http
POST /api/courses
```

### Request Headers

```http
Content-Type: application/json
```

### Request Body

```json
{
  "name": "REST API Fundamentals",
  "description": "Learn HTTP methods, routing, and status codes.",
  "target_date": "2026-12-31",
  "status": "Not Started"
}
```

### cURL Example

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "REST API Fundamentals",
    "description": "Learn HTTP methods, routing, and status codes.",
    "target_date": "2026-12-31",
    "status": "Not Started"
  }'
```

### Successful Response

**Status:** `201 Created`

**Response:**

```json
{
  "message": "Course created successfully.",
  "course": {
    "id": 1,
    "name": "REST API Fundamentals",
    "description": "Learn HTTP methods, routing, and status codes.",
    "target_date": "2026-12-31",
    "status": "Not Started",
    "created_at": "2026-12-14T10:30:00.000Z"
  }
}
```

## 2. Get All Courses

Returns all courses.

**Endpoint:**

```http
GET /api/courses
```

### cURL Example

```bash
curl http://localhost:5000/api/courses
```

### Successful Response

**Status:** `200 OK`

**Response:**

```json
[
  {
    "id": 1,
    "name": "REST API Fundamentals",
    "description": "Learn HTTP methods, routing, and status codes.",
    "target_date": "2026-12-31",
    "status": "Not Started",
    "created_at": "2026-12-14T10:30:00.000Z"
  }
]
```

If there are no courses, the response is:

```json
[]
```

## 3. Get a Specific Course

Returns one course by its ID.

**Endpoint:**

```http
GET /api/courses/:id
```

**Example:**

```http
GET /api/courses/1
```

### cURL Example

```bash
curl http://localhost:5000/api/courses/1
```

### Successful Response

**Status:** `200 OK`

**Response:**

```json
{
  "id": 1,
  "name": "REST API Fundamentals",
  "description": "Learn HTTP methods, routing, and status codes.",
  "target_date": "2026-12-31",
  "status": "Not Started",
  "created_at": "2026-12-14T10:30:00.000Z"
}
```

### Course Not Found Response

**Status:** `404 Not Found`

**Response:**

```json
{
  "error": "Course not found."
}
```

## 4. Update a Course

Replaces the editable information for an existing course.

The course ID and creation timestamp cannot be changed.

**Endpoint:**

```http
PUT /api/courses/:id
```

**Example:**

```http
PUT /api/courses/1
```

### Request Headers

```http
Content-Type: application/json
```

### Request Body

All course fields are required when using `PUT`:

```json
{
  "name": "Advanced REST API Design",
  "description": "Learn advanced REST API design and architecture.",
  "target_date": "2027-01-15",
  "status": "In Progress"
}
```

### cURL Example

```bash
curl -X PUT http://localhost:5000/api/courses/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Advanced REST API Design",
    "description": "Learn advanced REST API design and architecture.",
    "target_date": "2027-01-15",
    "status": "In Progress"
  }'
```

### Successful Response

**Status:** `200 OK`

**Response:**

```json
{
  "message": "Course updated successfully.",
  "course": {
    "id": 1,
    "name": "Advanced REST API Design",
    "description": "Learn advanced REST API design and architecture.",
    "target_date": "2027-01-15",
    "status": "In Progress",
    "created_at": "2026-12-14T10:30:00.000Z"
  }
}
```

## 5. Delete a Course

Deletes a course by its ID.

**Endpoint:**

```http
DELETE /api/courses/:id
```

**Example:**

```http
DELETE /api/courses/1
```

### cURL Example

```bash
curl -X DELETE http://localhost:5000/api/courses/1
```

### Successful Response

**Status:** `200 OK`

**Response:**

```json
{
  "message": "Course deleted successfully.",
  "course": {
    "id": 1,
    "name": "REST API Fundamentals",
    "description": "Learn HTTP methods, routing, and status codes.",
    "target_date": "2026-12-31",
    "status": "Not Started",
    "created_at": "2026-12-14T10:30:00.000Z"
  }
}
```

---

## ⚠️ Validation Errors

The API returns a `400 Bad Request` response when required fields are missing or invalid.

### Example 1: Missing Required Fields

**Example Request:**

```json
{
  "name": "Node.js Fundamentals",
  "description": "Learn Node.js."
}
```

**Example Response:**

```json
{
  "error": "Validation failed.",
  "details": ["target_date is required.", "status is required."]
}
```

### Example 2: Invalid Course Status

An invalid status produces an error.

**Example Request:**

```json
{
  "name": "Node.js Fundamentals",
  "description": "Learn Node.js.",
  "target_date": "2026-12-31",
  "status": "Started"
}
```

**Response:**

```json
{
  "error": "Validation failed.",
  "details": ["status must be one of: Not Started, In Progress, Completed."]
}
```

## 📊 HTTP Status Codes

| Status Code                 | Meaning                           |
| --------------------------- | --------------------------------- |
| `200 OK`                    | Request completed successfully    |
| `201 Created`               | Course created successfully       |
| `400 Bad Request`           | Invalid request or missing fields |
| `404 Not Found`             | Course or route not found         |
| `500 Internal Server Error` | Server or file system error       |

---

## 🔧 Troubleshooting

This section covers common issues you may encounter while setting up or running the application.

### 1. `npm: command not found`

Node.js and npm may not be installed.

Install Node.js from:

https://nodejs.org/

Then verify the installation:

```bash
node --version
npm --version
```

### 2. `Cannot find module 'express'`

Install the project dependencies:

```bash
npm install
```

If the problem continues, remove the existing dependency folder and lock file, then reinstall:

**Linux / macOS:**

```bash
rm -rf node_modules package-lock.json
npm install
```

**Windows PowerShell:**

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### 3. `EADDRINUSE: address already in use`

Port `5000` is already being used by another application.

Stop the other application, or change the `PORT` value in `app.js`:

```javascript
const PORT = 5001;
```

If you change the port, access the API using the new port:

```text
http://localhost:5001
```

### 4. `courses.json` is Not Created

Check the following:

- The application has permission to write to its directory.
- You started the application using `npm start`.
- There is no invalid file or folder named `courses.json`.
- The terminal does not display a file system error.

The application creates the file automatically when it first reads or writes course data.

### 5. `courses.json` Contains Invalid JSON Data

The file may have been manually edited incorrectly.

Replace its contents with:

```json
[]
```

Then restart the application.

### 6. Course Not Found

Make sure the course ID exists.

First, list all courses:

```bash
curl http://localhost:5000/api/courses
```

Then use an ID from the response:

```bash
curl http://localhost:5000/api/courses/1
```

### 7. Invalid Date Error

The `target_date` must use the `YYYY-MM-DD` format.

**Correct:**

```text
2026-12-31
```

**Incorrect:**

```text
31-12-2026
12/31/2026
2026-2-1
```

### 8. Invalid Status Error

The status must exactly match one of these values:

- `Not Started`
- `In Progress`
- `Completed`

Status values are case-sensitive. For example, `completed` is invalid, while `Completed` is valid.

---

**CodeCraftHub**
