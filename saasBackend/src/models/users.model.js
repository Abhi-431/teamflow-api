import mongoose,{Schema} from 'mongoose'
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken" 
const userSchema=new Schema({
    username:{
        type:String,
        required:true,
        unique:true,
         trim:true,
    },
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        lowercase:true,
        unique:true,
        trim:true,
        required:true
    },
    password:{
        type:String,
        required:true,
    },
    phone:{
        type:String,
        required:true,
    },
    avatar:{
        type:String,
    },
    coverImage:{
         type:String,
    },
    role: {
      type: String,
      enum: ["Owner", "Admin", "Hr", "Manager", "Employee"],
      default: "Employee",
    },
    avatar: {
            type: String, // cloudinary url
            required: true,
        },
    coverImage: {
            type: String, // cloudinary url
        },
    organisationId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"organisation",
    },
    isActive:{
        type:Boolean,
        default:true
    },
    mustChangePassword:{
         type:Boolean,
        default:false
    },
    refreshToken: {
         type: String, select: false
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    }
},{
    timestamps:true
})


userSchema.pre("save",async function () {
    if(!this.isModified("password")) return;
    this.password= await bcrypt.hash(this.password,10)
})

userSchema.methods.isPasswordCorrect=async function (password) {
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.getRefreshToken= function () {
    return jwt.sign(
        {
            _id:this.id
        },process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}
userSchema.methods.getAccessToken= function () {
    return jwt.sign(
        {
            _id:this.id,
            email:this.email,
            name:this.name,
            username:this.username
        },process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
export const User=mongoose.model("User",userSchema);