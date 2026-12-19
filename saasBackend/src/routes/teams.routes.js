import {Router} from 'express'
import { verifyJwt } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/roles.middleware.js';
import { addMember, changeTeamManager, createTeam, deleteTeam,
     getMyTeams, getTeamById, getTeams, removeMember, updateTeam } from '../controllers/teams.controller.js';



const router=Router();
router.use(verifyJwt);

router.route("/").post(authorizeRoles("Owner","Admin"),createTeam).get(getTeams);
router.route("/my").get(getMyTeams);
router.route("/:teamId")
.get(getTeamById)
.patch(updateTeam)
.delete(authorizeRoles("Owner","Admin"),deleteTeam)

router.route("/:teamId/members").post(addMember)
router.route("/:teamId/members/:userId").delete(removeMember)
router.route("/:teamId/manager").patch(authorizeRoles("Owner","Admin"),changeTeamManager)


export default router;