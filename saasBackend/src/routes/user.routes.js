import { Router } from "express";
import {
    registerorganisation,
    loginUser,
    refreshToken,
    createUserViaorganisation,
    cancelInvite,
    resendInvite,
    chnagePassword, 
    forgotPassword,
    resetPassword,
    getorganisationUsers,
    updateMyProfile,
    getUserProfile,
    toggleUserActive,
    changeUserRole,
    logoutUser,
getMyProfile} from "../controllers/user.controller.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/roles.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
const router=Router()

// router.route("/send-mail").post(sendEmail)
router.route("/register-org").post(upload.fields([
    {
        name:"avatar",
        maxCount:1
    },
    {
        name:"coverImage",
        maxCount:1
    }
]),registerorganisation);
router.route("/login").post(loginUser);
router.route("/refresh-token").post(refreshToken);
router.route("/me").get(verifyJwt, getMyProfile);
router.route("/create-user").post(verifyJwt, authorizeRoles("Owner", "Admin"), createUserViaorganisation);
router.route("/cancel-invite/:userId").delete(verifyJwt,authorizeRoles("Owner","Admin"),cancelInvite);
router.route("/resend-invite/:userId").post(verifyJwt,authorizeRoles("Owner","Admin"),resendInvite);
router.route("/change-password").post(verifyJwt,chnagePassword);
router.route("/forgot-password").post(forgotPassword);
router.route("/reset-password/:token").post(resetPassword);
router.route("/").get(verifyJwt, authorizeRoles("Owner", "Admin", "Hr"), getorganisationUsers);
router.route("/me").patch(verifyJwt, updateMyProfile);
router.route("/profile/:username").get(verifyJwt, getUserProfile);
router.route("/toggle-active/:userId").patch(verifyJwt, authorizeRoles("Owner", "Admin"), toggleUserActive);
router.route("/:userId/change-role").patch(verifyJwt,authorizeRoles("Owner", "Admin"),changeUserRole);
router.route("/logout").post(verifyJwt,logoutUser);
export default router;