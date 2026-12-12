import { isValidObjectId } from "mongoose";
import { ApiError } from "../utility/ApiError.js";
import { Project } from "../models/project.model.js";
import { Team } from "../models/team.model.js";
import { Task,TASK_PRIORITY,TASK_STATUS } from "../models/task.model.js";
import { asyncHandler } from "../utility/AsyncHandler.js";
import { canManageProject, canViewProject } from "../utility/projectAccess.js";
import { ApiResponse } from "../utility/ApiResponse.js";






const parseDate=(value,label)=>{
    if(value===undefined) return undefined;
    if(value===null || value==="")return null;

    const date=new Date(value);
    if(isNaN(date.getTime())) throw new ApiError(400,`Invalid ${label}`);
    return date;
}


const loadProjectTeam=async(req,projectId)=>{
    if(!isValidObjectId(projectId)){
        throw new ApiError(400,"Invalid project id.")
    }
    const project=await Project.findOne({
        organizationId:req.user.organizationId,
        _id:projectId,
    })
    if(!project)throw new ApiError(404,"Project not found.");
    const team= await Team.findOne({
        _id:project.teamId,
        organizationId:req.user.organizationId,
    })
    if(!team)throw new ApiError(404,"Team not found.")
        return {project,team};
}

const loadTask= async(req,taskId)=>{
    if(!isValidObjectId(taskId)){
        throw new ApiError(400, "Invalid task id.")
    }
    const task =await Task.findOne({
        _id:taskId,
        organisationId:req.user.organisationId,
    })
    if(!task){
        throw new ApiError(404,"Task not found.")
    }
    const {project,team}= await loadProjectTeam(req, task.projectId)
    return {task,project,team};
}

const checkAssignee=async (req,project,userId)=>{
    if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid assignee id.");
  }
   if (!project.members.some((id) => String(id) === String(userId))) {
    throw new ApiError(400, "The assignee must be a member of this project.");
  }
  const user=await User.findOne({
    _id:userId,
    organisationId: req.user.organisationId,
  }).select("name mustChangePassword isActive")

  if(!user){
    throw new ApiError(404," User not found.")
  }
  if(user.mustChangePassword || user.isActive===false){
    throw new ApiError(400, "Pending or deactivated users cannot be assigned tasks.");
  }
  return user;
}


const createTask=asyncHandler(async(req,res)=>{
    const {title, description, projectId, assigneeId, priority, dueDate}=req.body;
    if (!title || !String(title).trim()) {
    throw new ApiError(400, "Task title is required.");
  }
  if (!projectId) throw new ApiError(400, "Project is required.");
  if (priority !== undefined && !TASK_PRIORITY.includes(priority)) {
    throw new ApiError(400, "Invalid priority.");
  }
  const {project,team}=await loadProjectTeam(req,projectId);
  if(!canManageProject(req.user,project,team)){
    throw new ApiError(403, "You are not allowed to create tasks in this project.");
  }
  let assignee=null;
  if(assigneeId){
    assignee=await checkAssignee(req,projectId,userID);
  }
   const task= await Task.create({
    title:String(title).trim(),
    description: description?String(description).trim():"",
    projectId:project._id,
    assignee,
    priority:priority||"medium",
    dueDate:parseDate(dueDate,"due Date"),
    cretedBy:req.user._id

   })
   return res
   .status(200)
   .json(new ApiResponse(200,task,"Task created successdully."))
})


const getTask=asyncHandler(async (req,res) => {
    const {projectId,status,priority,assignee}=req.query;
    if (!projectId) throw new ApiError(400, "projectId is required.");

    const { project, team } = await loadProjectAndTeam(req, projectId);

    if (!canViewProject(req.user, project, team)) {
    throw new ApiError(403, "You are not allowed to view tasks of this project.");
    }

    const page=Math.max(parseInt(req.query.page)||1,1);
    const limit=Math.min(Math.max(parseInt(req.query.limit)||20,1),100);
     const filter = {
    organisationId: req.user.organisationId,
    projectId: project._id,
    };
    if (status) {
    if (!TASK_STATUS.includes(status)) throw new ApiError(400, "Invalid status filter.");
    filter.status = status;
  }
  if (priority) {
    if (!TASK_PRIORITY.includes(priority)) throw new ApiError(400, "Invalid priority filter.");
    filter.priority = priority;
  }
  if (assignee) {
    if (!mongoose.isValidObjectId(assignee)) throw new ApiError(400, "Invalid assignee filter.");
    filter.assignee = assignee;
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("assignee", "name username")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        tasks,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
      "Tasks fetched successfully."
    )
  );
})


const getMyTasks=asyncHandler(async (req,res) => {
    const filter={
        organizationId:req.user.organisationId,
        _id:req.user._id
    }
    if(req.query.status){
        if(!TASK_STATUS.includes(req.query.status)){
            throw new ApiError(400,"Invalid status filter.");
        }
        filter.status=req.query.status;
    }
    const tasks=await Task.find({filter})
    .populate("name ","projectId")
    .sort({createdAt:-1})
    return res
    .status(200)
    .json(new ApiResponse(200,tasks,"Your tasks fetched successfully."))
})

const getTaskById=asyncHandler(async(req,res)=>{
  const {task ,project ,team}=await loadTask(req,req.params.taskId);
  if(!canViewProject(req.user,project,team)){
    throw new ApiError(403,"you are not allowed to view this task.")
  }
  await task.populate([
    {path:"assignee",select:"name username email"},
    {path:"createdBy",select:"name username"},
    {path:"projectId",select:"name "},
  ])
  return res
  .status(200)
  .json(new ApiResponse(200,task,"Task fethed successfully."))
})

const updateTask=asyncHandler(async(req,res)=>{
  const {task,project,team}=await loadTask(req,req.params.taskId);
  if(!canManageProject(req.user,project,team)){
    throw new ApiError(403, "You are not allowed to updateTask details.");
  }
  const {title,description,priority,dueDate}=req.body;
  if(title===undefined &&
    description===undefined&&
    priority===undefined &&
    dueDate===undefined 
  )throw new ApiError(400, "Nothing to update. ");
  if(title!==undefined ){
    if(!String(title).trim())throw new ApiError(400,"Task title can't be empty.");
    task.title=String(title).trim();
  }
  if(priority!==undefined){
    if(!TASK_PRIORITY.includes(priority))throw new ApiError(400,"Invalid priority.");
    task.priority=priority;
  }
  if(description!==undefined){
    task.description=description;
  }
  if(dueDate!==undefined)task.dueDate=parseDate(dueDate,"due date")
  await task.save();
  return res
  .status(200)
  .json(200,task,"Task updated successfullly.")
})

const updateTaskStatus=asyncHandler(async(req,res)=>{
  const {task,project,team}=await loadTask(req,req.params.taskId)
  if(!canManageProject(req.user,project,team))throw new ApiError(403,"You are not allowed to updatestatus.");
  const isAssignee = task.assignee && String(task.assignee) === String(req.user._id);
  if (!isAssignee && !canManageProject(req.user, project, team)) {
    throw new ApiError(403, "You are not allowed to change this task's status.");
  }

  const status=req.body;
  if (!TASK_STATUS.includes(status)) {
    throw new ApiError(400, "Invalid status.");
  }
  task.status = status;
  await task.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { _id: task._id, status }, "Task status updated."));
})

const assignTask=asyncHandler(async(req,res)=>{
  const {task,project,team}=await loadTask(req,req.params.taskId)
   if (!canManageProject(req.user, project, team)) {
    throw new ApiError(403, "You are not allowed to assign this task.");
  }
  const {assigneeId}=req.body;
  if (assigneeId === undefined) {
    throw new ApiError(400, "assigneeId is required (use null to unassign).");
  }
  const assignee =assigneeId ?(await checkAssignee(req,project, assigneeId))._id:null;
  await task.save();
  return res
  .status(200)
  .json(new ApiResponse(200,{_id:task._id,assignee:task.assignee},
    task.assignee ?"Task assigned" :"Task unassigned."
  ))
})

const deleteTask=asyncHandler(async(req,res)=>{
   const { task, project, team } = await loadTask(req, req.params.taskId);

  if (!canManageProject(req.user, project, team)) {
    throw new ApiError(403, "You are not allowed to delete this task.");
  }
  await task.deleteOne({
    _id:task.id,

  })
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Task deleted successfully."));
})


export {
    createTask,
    getTask,
    getMyTasks,
    getTaskById,
    updateTask,
    updateTaskStatus,
    assignTask,
    deleteTask
}