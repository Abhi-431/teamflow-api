import {Router} from 'express'
import { verifyJwt } from '../middlewares/auth.middleware.js';
import { assignTask, createTask, deleteTask, getMyTasks, getTask, getTaskById, updateTask, updateTaskStatus } from '../controllers/task.controller.js';


const router=Router();
router.use(verifyJwt)

router.route("/").post(createTask).get(getTask)

router.route("/my").get(getMyTasks)
router.route("/:taskId")
    .get(getTaskById)
    .patch(updateTask)
    .delete(deleteTask)

router.route("/:taskId/status").patch(updateTaskStatus)
router.route("/:taskId/assign").patch(assignTask)

export default router;
