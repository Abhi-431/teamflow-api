import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/roles.middleware.js";
import { createProject, deleteProject, getMyProjects, getProjects, updateProject,updateProjectStatus,changeProjectLead,addProjectMember,removeProjectMember } from "../controllers/project.controller.js";


const router=Router()
router.use(verifyJwt)

router.route("/")
   .post(authorizeRoles("Owner","Admin","Manager"),createProject)
   .get(getProjects)
router.route("/my")
   .get(getMyProjects)

router.route("/:projectId")
   .patch(updateProject)
   .delete(deleteProject)
router.route("/:projectId/status").patch(updateProjectStatus);
router.route("/:projectId/lead").patch(changeProjectLead);
router.route("/:projectId/members").post(addProjectMember);
router.route("/:projectId/members/:userId").delete(removeProjectMember);


export default router;