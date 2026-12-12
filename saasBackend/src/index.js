import dotenv from 'dotenv'
dotenv.config({ path: "./.env" });// Read that line and make a comment during documentation .

import app from "./app.js";
import connectDatabase from './db/db.js';

connectDatabase()
.then(() => {
  app.listen(process.env.PORT || 3000, () => {
    console.log("Server running on port", process.env.PORT || 3000);
  });
})
.catch(err => {
  console.log("MongoDB connection failed", err);
});