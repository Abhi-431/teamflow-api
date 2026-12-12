import jwt from "jsonwebtoken";
import { asyncHandler } from "../utility/AsyncHandler.js";
import { User } from "../models/users.model.js";
import { ApiError } from "../utility/ApiError.js";

export const verifyJwt=asyncHandler(async (req,res,next) => {
    try {
        const token =
          req.cookies?.accessToken ||
          req.header("Authorization")?.replace("Bearer ", "");        
        if(!token){
            throw new ApiError(401,"Unauthorized request");
        }
        const decode=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
        const user= await User.findById(decode?._id).select("-password  -refreshToken")
        req.user=user;
        next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});