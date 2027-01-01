import mongoose from "mongoose";
import { asyncHandler } from "../utility/AsyncHandler.js";
import { User } from "../models/users.model.js";
import { organisation } from "../models/organisation.model.js";
import { ApiError } from "../utility/ApiError.js";
import { ApiResponse } from "../utility/ApiResponse.js";
import jwt from "jsonwebtoken";
import { Sessions } from "../models/session.model.js";
import { generateTempPassword, generateUsername } from "../utility/generateUsername.js";
import { sendEmail } from "../utility/sendEmail.js";
import { ROLES, CAN_ASSIGN, ROLE_RANK } from "../utility/roles.js";
import crypto from "crypto"
import { refreshCookieOptions,accessCookieOptions, clearCookieOptions } from "../utility/cookieOptions.js";
import { uploadOnCloudinary } from "../utility/cloudinary.js";
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Access and refresh token created here.

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId)
    const refreshToken = user.getRefreshToken()
    const accessToken = user.getAccessToken()
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    return { accessToken, refreshToken }

  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating access and refresh token")
  }
}

//All allowed roles in each controller .
const ALLOWED_ROLES = ["Owner", "Admin", "Manager", "Hr"];

// Register organisation as an organisation owner.
const registerorganisation = asyncHandler(async (req, res) => {
  console.log("hello")
  const { organisationName, name, username, email, password, phone} = req.body;
  // 1. validate input
  const fields = [organisationName, name, username, email, password, phone];
  if (fields.some((f) => !f || !String(f).trim())) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (password.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters" });
  }

  // 2. email and username must be free
  const existingUser = await User.findOne({
    $or: [{ email: email.toLowerCase().trim() }, { username: username.trim() }],
  });
  if (existingUser) {
    throw new ApiError(409, "User with email or username exists.")
  }
  const avatarLocalPath = req.files?.avatar[0]?.path;//read it
  //console.log(avatarLocalPath)
  const CoverImageLocalPath = req.files?.coverImage[0]?.path;//read it
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }
  const avatar = await uploadOnCloudinary(avatarLocalPath)
  const coverImage = await uploadOnCloudinary(CoverImageLocalPath)
  if (!avatar) {
    throw new ApiError(400, "Avatar file is required");
  }

  const userId = new mongoose.Types.ObjectId();
  const orgId = new mongoose.Types.ObjectId();
  // 5. save the organisation, then its owner
  await organisation.create({
    _id: orgId,
    name: organisationName,
    owner: userId,
  });



  let user;
  
  try {
    user = await User.create({
      _id: userId,
      name,
      username,
      email,
      avatar:avatar.url,
      coverImage:coverImage?.url||"",
      password, // hashed by the pre-save hook
      phone,
      organisationId: orgId,
      role: "Owner"
    });
  } catch (error) {
    // the user failed, so remove the organisation we just created
    await organisation.deleteOne({ _id: orgId });
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "Email or username already in use" });
    }
    throw error;
  }

  // 6. never send the password hash back
  const safeUser = user.toObject();
  delete safeUser.password;
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      message: "organisation registered successfully",
      user: safeUser,
      accessToken,
    });
});






// Creating user via organisation only Owner and Admin are allowed.
const createUserViaorganisation = asyncHandler(async (req, res) => {

  const { email, name, phone } = req.body
  if ([email, name, phone].some((f) => !f || !String(f).trim())) {
    throw new ApiError(409, "All fields are required.")
  }
  const cleanEmail = String(email).toLowerCase().trim();
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
    throw new ApiError(401, "Invali email address.");
  }


  if (await User.exists({ email })) {
    throw new ApiError(401, "User with this email already exist.")
  }

  const tempPassword = generateTempPassword();

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")
  const tokenExpires = Date.now() + 48 * 60 * 60 * 1000; // 48 hours



  let employee;
  for (let attempt = 0; attempt < 3 && !employee; attempt++) {
    const username = await generateUsername(name, email);
    try {
      employee = await User.create({
        name, email, phone, username,
        password: tempPassword,                       // hashed by the pre-save hook
        organisationId: req.user.organisationId,
        role: "Employee",
        mustChangePassword: true,
        passwordResetToken: hashedToken,
        passwordResetExpires: tokenExpires
      });
    } catch (error) {
      if (error.code === 11000) {
        if (error.keyPattern?.email) {
          throw new ApiError(409, "A user with this email already exist.");
        }
        continue;
      }
      throw error;
    }

  }
  if (!employee) {
    throw new ApiError(401, "Unable to create a unique username try again after sometime.");
  }
  const setupLink = `${process.env.FRONTEND_URL}/${rawToken}/reset-password`;
  let emailSent = true;
  try {
    await sendEmail({
      to: cleanEmail,
      subject: "Set your password to activate your account",
      text:
        `Hi ${employee.name},\n\n` +
        `An account was created for you.\n` +
        `Use this link to set your password. It expires in 48 hours:\n` +
        `${setupLink}\n\n` +
        `Your username is ${employee.username}.\n`,
    });
  } catch (error) {
    emailSent = false;
    console.error("Welcome email failed:", error.message);
  }
  const safeUser = employee.toObject();
  delete safeUser.password;
  delete safeUser.refreshToken;
  delete safeUser.passwordResetToken;
  delete safeUser.passwordResetExpires;

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: safeUser, emailSent },
        emailSent
          ? "User created and invite email sent"
          : "User created, but the email could not be sent"
      )
    );
});


// Login user using email/username and password.
const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;
  if (!email && !username) {
    throw new ApiError(401, "Email or Username is required");
  }
  console.log("hello")
  const user = await User.findOne({
    $or: [{ email }, { username }]
  })
  if (!user) {
    throw new ApiError(404, "User not found with this Email ir Username.");
  }
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "password is inCorrect");
  }
  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
  const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user._id)

  return res
    .status(200)
    .cookie("accessToken", accessToken, accessCookieOptions)
    .cookie("refreshToken", refreshToken, refreshCookieOptions)
    .json(
        new ApiResponse(200, {
            user: loggedInUser
        }, "User logged in successfully.")
    );
});


//Refresh both access and refreshtoken .
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken
  if (!token) {
    throw new ApiError(404, "Token not found.")
  }
  console.log("Token got refresh")

  try {
    const decodeToken = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decodeToken._id).select("+refreshToken")
    if (!user) {
      throw new ApiError(401, "Invalid refreshToken");
    }
    if (token !== user?.refreshToken) {
      throw new ApiError(401, "Refresh Token is Expired or Invalid ");

    }
    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshToken(user._id);

return res
    .status(200)
    .cookie("accessToken", accessToken, accessCookieOptions)
    .cookie("refreshToken", newRefreshToken, refreshCookieOptions)
    .json(
        new ApiResponse(200, null, "Access token refreshed")
    );
  } catch (error) {
    res
    .clearCookie("accessToken", clearCookieOptions)
    .clearCookie("refreshToken", clearCookieOptions)
    .clearCookie("refreshToken", { ...clearCookieOptions, path: "/api/v1/users/refresh-token" });

  throw new ApiError(401, error?.message || "Invalid Refresh token");
  }
})
const getMyProfile = asyncHandler(async (req, res) => {
  console.log(req.user);
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "User fetched successFully"))
})
// Admin and Owner can promote or demote the role of every employee.
const changeUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params
  const { role: newRole } = req.body
  const caller = req.user

  if (!ROLES.includes(newRole)) {
    console.log(newRole)
    throw new ApiError(400, "Invalid role.");
  }
  console.log(userId)
  console.log(caller)

  const target = await User.findOne({
    _id: userId,
    organisationId: caller.organisationId
  });
  console.log(target)
  if (!target) {
    throw new ApiError(404, "User not found");
  }

  if (target.role === 'Owner') {
    throw new ApiError(403, "The owner's role cannot be changed.");
  }

  if (target._id.equals(caller._id)) {
    throw new ApiError(403, "You cannot chnge your own role. ")
  }

  if (ROLE_RANK[target.role] >= ROLE_RANK[caller.role]) {
    throw new ApiError(403, "You cannot change role of a user of same higher rank");
  }
  if (!CAN_ASSIGN[caller.role]?.includes(newRole)) {
    throw new ApiError(403, "You cannot assign this role.");
  }
  target.role = newRole;
  await target.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, { _id: target._id, role: target.role }, "Role updated."))
})

// if you have previous password you can change your current pass.
const chnagePassword = asyncHandler(async (req, res) => {
  const { password, newPassword, confirmPassword } = req.body;
  if (!newPassword || !confirmPassword || !password) {
    throw new ApiError(400, "All fields are required.");
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, "Password must contain 8 characters.");
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "New password and confirm password do not match.");
  }
  if (newPassword === password) {
    throw new ApiError(400, "New password must be different from the current one.");
  }
  const user = await User.findById(req.user._id).select("+password");
  console.log(user);
  if (!user) {
    throw new ApiError(404, "User not found .")
  }
  const isCorrect = await user.isPasswordCorrect(password);
  console.log(isCorrect)
  if (!isCorrect) {
    throw new ApiError(401, "Incorrect Password .");
  }
  user.password = newPassword; // hashed by the pre-save hook
  user.mustChangePassword = false;
  await user.save();
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };
  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, user, "Password changed successfully."))

})



// const sendEmail=asyncHandler(async (req,res) => {
//     const { receiver, subject, name,text } = req.body;

//   if (!receiver || !subject) {
//     throw new ApiError(400, 'receiver and subject are required');
//   }

//   let info;
//   try{
//      info = await transporter.sendMail({
//       from: process.env.MAIL_FROM,
//       to: receiver,
//       subject,
//       text:`hello ${name} this email is regarding ${text}`
//     });
//   } catch (err) {
//     throw new ApiError(500, `Failed to send email: ${err.message}`);
//   }
//   return res
//     .status(200)
//     .json(
//       new ApiResponse(
//         200,
//         { receiver, subject, messageId: info.messageId },
//         'Email sent successfully'
//       )
//     );
// });


// Hashtoken can create a hash.
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");


// Forget pass send a link on your mail.
const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  if (!email) throw new ApiError(400, "Email is required.");

  // same answer whether or not the user exists
  const genericResponse = new ApiResponse(
    200,
    null,
    "If this email is registered, a reset link has been sent."
  );

  const user = await User.findOne({ email });
  if (!user) return res.status(200).json(genericResponse);

  const rawToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpires = Date.now() + 20 * 60 * 1000; // 20 minutes
  await user.save({ validateBeforeSave: false });

  const resetLink = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      text:
        `Hi ${user.name},\n\n` +
        `Use this link to set a new password. It expires in 20 minutes:\n` +
        `${resetLink}\n\n` +
        `If you did not ask for this, you can ignore this email.`,
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    console.error("Reset email failed:", error.message);
    throw new ApiError(500, "Could not send the reset email. Try again later.");
  }

  return res.status(200).json(genericResponse);
});
// Reset password reset your password.
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  if (!password || password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters.");
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new ApiError(400, "Password and confirm password do not match.");
  }

  const user = await User.findOne({
    passwordResetToken: hashToken(token),
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    throw new ApiError(400, "This reset link is invalid or has expired.");
  }

  user.password = password; // hashed by your pre-save hook
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshToken = undefined; // logs out old sessions
  user.mustChangePassword = false;
  await user.save(); // runs the pre-save hook

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password updated. Please log in."));
});
// owner can resend invite to the user.
const resendInvite = asyncHandler(async (req, res) => {
  const { userId } = req.params
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid User Id .");
  }
  const user = await User.findById({
    _id: userId,
    organisation: req.user.organisationId
  })
  if (!user) {
    throw new ApiError(404, "User not found ");
  }
  if (!user.mustChangePassword) {
    throw new ApiError(400, "User already activated his account ");
  }
  const prevToken = user.passwordResetToken;
  const prevExpires = user.passwordResetExpires;

  const rawToken = crypto.randomBytes(32).toString('hex')
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpires = Date.now() + 48 *60 * 60 * 1000; // 20 minutes
  await user.save({ validateBeforeSave: false });


  const setupLink = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`

  try {
    await sendEmail({
      to: user.email,
      subject: "Set your password to activate your account.",
      text:
        `Hi ${user.name},\n\n` +
        `Here is your new link to set your password. It expires in 48 hours:\n` +
        `${setupLink}\n\n` +
        `Your username is ${user.username}.\n`,
    })
  } catch (error) {
    user.passwordResetToken = prevToken;
    user.passwordResetExpires = prevExpires;
    await user.save({ validateBeforeSave: false });
    console.error("Resend invite email failed:", error.message);
    throw new ApiError(500, "Could not send the invite email. Try again later.");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Invite email sent again."));

})
// Owner can cancel invite or togetherly delete user .
const cancelInvite = asyncHandler(async (req, res) => {
  const { userId } = req.params
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user Id .");
  }
  const user = await User.findOne({
    _id: userId,
    organisationId: req.user.organisationId,
  });
  if (!user) {
    throw new ApiError(404, "User not found.")
  }
  if (!user.mustChangePassword) {
    throw new ApiError(400, "User already activated this account .");
  }
  await User.deleteOne({ _id: user._id });
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Invite cancelled and user removed."))
})
// Update data like name username or phone.
const updateMyProfile = asyncHandler(async (req, res) => {
  const { username, name, phone } = req.body
  const updates = {};
  if (name !== undefined) {
    if (!String(name).trim()) throw new ApiError(400, "Name cannot be empty.");
    updates.name = String(name).trim();
  }
  if (phone !== undefined) {
    if (!String(phone).trim()) throw new ApiError(400, "Phone cannot be empty.");
    updates.phone = String(phone).trim();
  }
  if (username !== undefined) {
    const cleanusername = String(username).toLowerCase().trim();
    if (!cleanusername) throw new ApiError(400, "User name cannot be empty.")
    updates.username = String(username).trim();
  }
  console.log(username)
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "Nothing to update.")
  }
  try {
    const user = await User.findByIdAndUpdate(req.user._id,
      {
        $set: updates
      },
      {
        new: true,
        runValidators: true
      }).select("-password -refreshToken")
    console.log(user)
    return res
      .status(200)
      .json(new ApiResponse(200, user, "details updated successfully."))
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "This username is already exist")
    }
    throw error;
  }

})
// learn paginate before executing it .
const getorganisationUsers = asyncHandler(async (req, res) => {

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  const { search, role } = req.query;


  const filter = {
    organisationId: req.user.organisationId
  }

  if (role) {
    if (!ROLES.includes(role)) throw new ApiError(400, "Invalid role filter.");

    filter.role = role
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i")
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User
      .find(filter)
      .select("-password -refreshToken -passwordResetToken -passwordResetExpires")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ])

  return res
    .status(200)
    .json(new ApiResponse(200,
      {
        users,
        pagination: {
          page,
          total,
          totalPages: Math.ceil(total / limit),
          limit
        }
      }, "User fetched Successfully."
    ))
})
// check it before use .
const getUserProfile = asyncHandler(async (req, res) => {
  const username = String(req.params.username || "").toLowerCase().trim();
  if (!username) {
    throw new ApiError(400, "Username is required.");
  }
  const user = await User.findOne({
    username,
    organisationId: req.user.organisationId
  }).select("-password  -refreshToken -passwordResetToken -passwordResetExpires")
  if (!user) {
    throw new ApiError(404, "user Not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully."))
})
// Logout the current user.
const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $unset: {
      refreshToken: 1
    }
  }, {
    new: true
  })
  const options = {
    httpOnly: true,
    secure: true,
  }
  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully."));
})
// Toggle the active status of current user .
const toggleUserActive = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user id.");
  }

  // scoped by organization so other companies' users can't be reached
  const user = await User.findOne({
    _id: userId,
    organizationId: req.user.organizationId,
  });
  if (!user) throw new ApiError(404, "User not found.");

  if (user._id.equals(req.user._id)) {
    throw new ApiError(403, "You cannot change your own status.");
  }
  if (user.role === "Owner") {
    throw new ApiError(403, "The owner cannot be deactivated.");
  }
  if (ROLE_RANK[user.role] >= ROLE_RANK[req.user.role]) {
    throw new ApiError(403, "You cannot change a user of equal or higher rank.");
  }

  user.isActive = !user.isActive;
  if (!user.isActive) user.refreshToken = undefined; // ends their session at next refresh
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(
      200,
      { _id: user._id, isActive: user.isActive },
      user.isActive ? "User activated." : "User deactivated."
    )
  );
});
export {
  // sendEmail,

  registerorganisation,
  loginUser,
  refreshToken,
  createUserViaorganisation,
  chnagePassword,
  forgotPassword,
  resetPassword,
  resendInvite,
  cancelInvite,
  getUserProfile,
  getorganisationUsers,
  updateMyProfile,
  toggleUserActive,
  changeUserRole,
  logoutUser, getMyProfile

}