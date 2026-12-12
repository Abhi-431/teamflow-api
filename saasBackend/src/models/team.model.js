import mongoose,{Schema} from "mongoose"



const teamSchema= new Schema({
name:{
    type:String,
    required:true,
    trim:true,
},
description:{
    type:String,
},
organisationId:{
    type: mongoose.Schema.Types.ObjectId,
    ref:"organisation",
    required:true
},
members:[{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
}],
managerId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
}
},{timestamps:true})

teamSchema.index(
  { organizationId: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);
teamSchema.index({ organizationId: 1, members: 1 });
export const Team= mongoose.model("Team",teamSchema)