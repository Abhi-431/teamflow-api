import mongoose, { Schema } from "mongoose";


const sessionSchema=new Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        require:[true,"User is required"]
    },
    refreshTokenHash:{
        type:String,
        require:[true,"RfreshToken is required"]
    },
    ip:{
        type:String,
        required:[true,"Ip address is required"]
    },
    userAgent:{
        type:String,
        require:[true,"User agent is required"]
    },
    revoke:{
        type:Boolean,
        default:false
    }
},{timestamps:true})



export const Sessions=mongoose.model("Sessions",sessionSchema)