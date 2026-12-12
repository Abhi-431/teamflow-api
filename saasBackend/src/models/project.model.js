import mongoose,{Schema} from "mongoose"

export const PROJECT_STATUS = ["planning", "active", "on_hold", "completed"];


const projectSchema= new Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        required:true,
        trim:true
    },
    teamId:[
        {
        type:mongoose.Schema.Types.ObjectId,
        ref:"Team"
    }
],
    organisationId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"organisation",
        required:true,
        index:true
    },
    members:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }],
    projectLead:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    status:{
        type:String,
        enum:PROJECT_STATUS,
        default:"Planned"
    },
    startDate:{
        type:Date
    },
    endDate:{
        type:Dtae
    }
},{timestamps:true})

projectSchema.index(
  { organisationId: 1, teamId: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);
projectSchema.index({ organisationId: 1, members: 1 });


export const Project=mongoose.model("Project",projectSchema)