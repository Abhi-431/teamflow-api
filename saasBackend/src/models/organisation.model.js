import mongoose,{Schema} from "mongoose";



const organisationSchema= new Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
},{timestamps:true})
  

export const organisation= mongoose.model("organisation",organisationSchema)