import express, { urlencoded } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import morgan from 'morgan'
import teamRouter from './routes/teams.routes.js'
import projectRouter from './routes/projects.routes.js'
import userRouter from './routes/user.routes.js'
import taskRouter from './routes/task.routes.js'
const app=express()

app.use(express.json({limit:"16kb"}))
app.use(morgan("dev"))
app.use(express.urlencoded({extended:true})) 
app.use(cookieParser())
app.use(
  cors({
    origin: process.env.CORS_ORIGIN, // http://localhost:5173
    credentials: true,
  })
);

app.get("/", (req, res) => {
    res.send("Server is up and running!");
});
app.use("/api/v1/users", userRouter);
app.use("/api/v1/teams",teamRouter);
app.use("/api/v1/projects",projectRouter);
app.use("/api/v1/tasks",taskRouter);

export default app;