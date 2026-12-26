import "dotenv/config";
import express from "express";
import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import cors from 'cors';
import { errorHandler } from "./src/middleware/error-handler.js";


// Middleware

const app = express();
// built in middleware
//location is mandatory
app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);
app.use(express.json());
app.use("/api", mainRouter);  // main Entry point localhost:5172/api

//final middleware for error handling
app.use(errorHandler);

async function startServer() {
  try {
    // Step 1: Request a connection from MySQL
    const connection = await db.getConnection();

    // Step 2: Confirm database connection
    console.log("MySQL connected successfully!");

    // Step 3: Release the connection back to the pool
    connection.release();

    // Step 4: Start Express
    app.listen(7000, () => {
      console.log("Server is running on port http://localhost:7000");
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
  }
}

// Call the function
startServer();
