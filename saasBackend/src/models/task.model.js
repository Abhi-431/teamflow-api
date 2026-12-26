import mongoose,{Schema} from "mongoose";

export const TASK_STATUS=["Todo","In Progress","Done"];
 export const TASK_PRIORITY=["low","medium","high"]

const taskSchema= new Schema({
    title:{
        type:String,
        required:true,
        trim:true,
    },
    description:{
        type:String,
        trim:true
    },
    status:{
        type:String,
        enum:TASK_STATUS,
        default:"Todo"
    },
    priority:{
        type:String,
        enum:TASK_PRIORITY,
        default:"Medium"
    },
    organisationId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"organisation",
        required:true,
        index:true
    },
    assignee:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    projectId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Project",
        required:true,
        index:true
    },
    dueDate:{
        type:Date
    },
    
},{timestamps:true})


taskSchema.index({organizationId:1, projectId:1, status:1})

taskSchema.index({organizationId:1, assignee:1} )

export const Task= mongoose.model("Task",taskSchema)