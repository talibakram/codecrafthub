// Import required packages
const express = require("express");
const fs = require("fs/promises");
const path = require("path");

// Create the Express application
const app = express();

// The server will run on this port
const PORT = 5000;

// The JSON file used to store course data
// This file will be created automatically if it does not exist.
const COURSES_FILE = path.join(__dirname, "courses.json");

// Allowed values for the course status field
const ALLOWED_STATUSES = [
  "Not Started",
  "In Progress",
  "Completed"
];

// Middleware that allows Express to read JSON request bodies
app.use(express.json());

// Enable CORS so frontend dashboard (Live Server) can call the API
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

/*
|--------------------------------------------------------------------------
| Helper functions for reading and writing courses.json
|--------------------------------------------------------------------------
*/

/**
 * Read all courses from courses.json.
 *
 * If the file does not exist, this function creates it with
 * an empty array and returns that empty array.
 */
async function readCourses() {
  try {
    const fileContents = await fs.readFile(COURSES_FILE, "utf8");

    // If the file is empty, treat it as an empty course list
    if (!fileContents.trim()) {
      return [];
    }

    // Convert the JSON text into a JavaScript array
    return JSON.parse(fileContents);
  } catch (error) {
    // The file does not exist yet
    if (error.code === "ENOENT") {
      try {
        // Create the file with an empty array
        await writeCourses([]);

        return [];
      } catch (writeError) {
        // Pass file write errors to the error-handling middleware
        writeError.message = `Unable to create courses.json: ${writeError.message}`;
        writeError.statusCode = 500;
        throw writeError;
      }
    }

    // Invalid JSON means the file is corrupted
    if (error instanceof SyntaxError) {
      const jsonError = new Error(
        "courses.json contains invalid JSON data."
      );

      jsonError.statusCode = 500;
      throw jsonError;
    }

    // Handle other file read errors
    error.message = `Unable to read courses.json: ${error.message}`;
    error.statusCode = 500;
    throw error;
  }
}

/**
 * Write all courses to courses.json.
 */
async function writeCourses(courses) {
  try {
    // JSON.stringify formats the data with indentation,
    // making the file easier for beginners to read.
    const fileContents = JSON.stringify(courses, null, 2);

    await fs.writeFile(COURSES_FILE, fileContents, "utf8");
  } catch (error) {
    error.message = `Unable to write to courses.json: ${error.message}`;
    error.statusCode = 500;
    throw error;
  }
}

/*
|--------------------------------------------------------------------------
| Validation helper functions
|--------------------------------------------------------------------------
*/

/**
 * Check whether a date uses the YYYY-MM-DD format
 * and represents a real calendar date.
 */
function isValidDate(dateString) {
  // First check the basic YYYY-MM-DD pattern
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  // Create a UTC date and compare each part.
  // This prevents invalid dates such as 2026-02-31.
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validate a course object.
 *
 * For a new course, all fields are required.
 * For PUT, all editable fields are also required.
 */
function validateCourse(course) {
  const errors = [];

  if (
    !course.name ||
    typeof course.name !== "string" ||
    !course.name.trim()
  ) {
    errors.push("name is required.");
  }

  if (
    !course.description ||
    typeof course.description !== "string" ||
    !course.description.trim()
  ) {
    errors.push("description is required.");
  }

  if (!course.target_date) {
    errors.push("target_date is required.");
  } else if (
    typeof course.target_date !== "string" ||
    !isValidDate(course.target_date)
  ) {
    errors.push("target_date must use the valid YYYY-MM-DD format.");
  }

  if (!course.status) {
    errors.push("status is required.");
  } else if (!ALLOWED_STATUSES.includes(course.status)) {
    errors.push(
      `status must be one of: ${ALLOWED_STATUSES.join(", ")}.`
    );
  }

  return errors;
}

/**
 * Find the next course ID.
 *
 * IDs start at 1. After a course is deleted, its ID is not reused.
 * For example, if the highest ID is 4, the next course receives ID 5.
 */
function getNextCourseId(courses) {
  if (courses.length === 0) {
    return 1;
  }

  const highestId = Math.max(
    ...courses.map((course) => Number(course.id) || 0)
  );

  return highestId + 1;
}

/**
 * Convert a route ID into a number and validate it.
 */
function getCourseId(id) {
  const courseId = Number(id);

  if (!Number.isInteger(courseId) || courseId < 1) {
    return null;
  }

  return courseId;
}

/*
|--------------------------------------------------------------------------
| API routes
|--------------------------------------------------------------------------
*/

/**
 * POST /api/courses
 *
 * Add a new course.
 */
app.post("/api/courses", async (req, res, next) => {
  try {
    const validationErrors = validateCourse(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validationErrors
      });
    }

    const courses = await readCourses();

    const newCourse = {
      id: getNextCourseId(courses),
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      target_date: req.body.target_date,
      status: req.body.status,
      created_at: new Date().toISOString()
    };

    courses.push(newCourse);

    await writeCourses(courses);

    return res.status(201).json({
      message: "Course created successfully.",
      course: newCourse
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/courses
 *
 * Get all courses.
 */
app.get("/api/courses", async (req, res, next) => {
  try {
    const courses = await readCourses();

    return res.status(200).json(courses);
  } catch (error) {
    next(error);
  }
});

// GET course statistics
app.get('/api/courses/stats', async (req, res) => {
    try {
        const filePath = path.join(__dirname, 'courses.json');
        let courses = [];

        try {
            const data = await require('fs').promises.readFile(filePath, 'utf8');
            courses = JSON.parse(data);
        } catch (err) {
            if (err.code !== 'ENOENT') throw err;
        }

        const stats = {
            total: courses.length,
            by_status: {
                'Not Started': courses.filter(c => c.status === 'Not Started').length,
                'In Progress': courses.filter(c => c.status === 'In Progress').length,
                'Completed': courses.filter(c => c.status === 'Completed').length
            }
        };

        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({
            error: `Failed to retrieve statistics: ${error.message}`
        });
    }
});

/**
 * GET /api/courses/:id
 *
 * Get one specific course by ID.
 */
app.get("/api/courses/:id", async (req, res, next) => {
  try {
    const courseId = getCourseId(req.params.id);

    if (courseId === null) {
      return res.status(400).json({
        error: "Course ID must be a positive integer."
      });
    }

    const courses = await readCourses();

    const course = courses.find((item) => item.id === courseId);

    if (!course) {
      return res.status(404).json({
        error: "Course not found."
      });
    }

    return res.status(200).json(course);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/courses/:id
 *
 * Replace all editable information for an existing course.
 *
 * The id and created_at values cannot be changed.
 */
app.put("/api/courses/:id", async (req, res, next) => {
  try {
    const courseId = getCourseId(req.params.id);

    if (courseId === null) {
      return res.status(400).json({
        error: "Course ID must be a positive integer."
      });
    }

    const validationErrors = validateCourse(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validationErrors
      });
    }

    const courses = await readCourses();

    const courseIndex = courses.findIndex(
      (course) => course.id === courseId
    );

    if (courseIndex === -1) {
      return res.status(404).json({
        error: "Course not found."
      });
    }

    const existingCourse = courses[courseIndex];

    const updatedCourse = {
      id: existingCourse.id,
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      target_date: req.body.target_date,
      status: req.body.status,
      created_at: existingCourse.created_at
    };

    courses[courseIndex] = updatedCourse;

    await writeCourses(courses);

    return res.status(200).json({
      message: "Course updated successfully.",
      course: updatedCourse
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/courses/:id
 *
 * Delete a course by ID.
 */
app.delete("/api/courses/:id", async (req, res, next) => {
  try {
    const courseId = getCourseId(req.params.id);

    if (courseId === null) {
      return res.status(400).json({
        error: "Course ID must be a positive integer."
      });
    }

    const courses = await readCourses();

    const courseIndex = courses.findIndex(
      (course) => course.id === courseId
    );

    if (courseIndex === -1) {
      return res.status(404).json({
        error: "Course not found."
      });
    }

    // Remove one course from the array
    const deletedCourse = courses.splice(courseIndex, 1)[0];

    await writeCourses(courses);

    return res.status(200).json({
      message: "Course deleted successfully.",
      course: deletedCourse
    });
  } catch (error) {
    next(error);
  }
});

/*
|--------------------------------------------------------------------------
| Error-handling middleware
|--------------------------------------------------------------------------
|
| This middleware catches errors passed through next(error).
| It must be defined after the API routes.
|--------------------------------------------------------------------------
*/

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  res.status(error.statusCode || 500).json({
    error: error.message || "An unexpected server error occurred."
  });
});

/*
|--------------------------------------------------------------------------
| Handle unknown routes
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found."
  });
});

/*
|--------------------------------------------------------------------------
| Start the server
|--------------------------------------------------------------------------
*/

app.listen(PORT, () => {
  console.log(`CodeCraftHub API is running at http://localhost:${PORT}`);
  console.log(`Course data is stored in: ${COURSES_FILE}`);
});
