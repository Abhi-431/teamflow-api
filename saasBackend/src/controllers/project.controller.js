import { isValidObjectId } from "mongoose";
import { asyncHandler } from "../utility/AsyncHandler.js";
import { ApiError } from "../utility/ApiError.js";
import { Team } from "../models/team.model.js";
import { canManageTeam } from "../utility/teamAccess.js";
import { User } from "../models/users.model.js";
import { Project, PROJECT_STATUS } from "../models/project.model.js";
import { ApiResponse } from "../utility/ApiResponse.js";
import { canManageProject } from "../utility/projectAccess.js";
import { Task } from "../models/task.model.js";

const SEE_ALL_ROLES = ["Owner", "Admin", "Hr"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


const parseDate=(value,label)=>{
    if(value===undefined || value===null || value==="")return undefined;
    const date=new Date(value);
    if(isNaN(date.getTime()))throw new ApiError(400,`Invalid ${lable}.`);
    return date;
}


const checkDateOrder=(start,end)=>{
    if(start&& end&& end<start){
        throw new ApiError(400,"End date cannot be before start date.");
    }
}
const loadTeam=async(req,teamId)=>{
    if(!isValidObjectId(teamId)){
        throw new ApiError(400,"Invalid team id.");        
    }
    const team=await Team.findOne({
        _id:teamId,
        organizationId:req.user.organizationId
    });
    if(!team) throw new ApiError(404,"Team not found.");
    return team;

}
const loadTeamMember=async(rea,team,userId)=>{
    if(!isValidObjectId(userId)){
        throw new ApiError(400,"Invalid user id.");
    }
    if(!team.members.some((id)=>String(id)===String(userId))){
        throw new ApiError(400,"This user is not a member of the project teams's.");
    }
    const user =await User.findOne({
        _id:userId,
        organisationId:req.user.organizationId
    }).select("name mustChangePassword isActive role");
    if(!user)throw new ApiError(404,"User not found.");
    if(user.mustChangePassword|| user.isActive===false){
        throw new ApiError(400,"Pending or deactivated user cannot be added to a project.")

    }
    return user;
}

const loadProject=async(req,projectId)=>{
    if(!isValidObjectId(projectId)){
        throw new ApiError(400,"Invalid project id.");
    }
    const project=await Project.findOne({
        _id:projectId,
        organisationId:req.user.organisationId
    });
    if(!project)throw new ApiError(404,"Project not found.")

    const team=await Team.findOne({
        _id:project.teamId,
        organizationId:req.user.organizationId
    })
    if(!team)throw new ApiError(404,"Team not found.");
    return {project,team};
}


const createProject=asyncHandler(async(req,res)=>{
    const {name , description, teamId, projectLead, startDate,endDate }=req.body
    if(!name||!String(name).trim()){
        throw new ApiError(400,"Project Name is required.");        
    }
    if(!teamId)throw new ApiError(400,"Team is required .");
    if(!projectLead)throw new ApiError(400,"Project lead is required .");
    const team =await loadTeam(req,teamId)
    if(!canManageTeam(req.user,team)){
        throw new ApiError(403,"You are not allowed to create project in this team.")
    }
    const lead=await loadTeamMember(req,team,projectLead);
    const start=parseDate(startDate,"start date");
    const end=parseDate(endDate,"end date");

    checkDateOrder(start,end);
    let project;
    try {
        project=await Project.create({
            name:String(name).trim(),
            description:description?String(description).trim():"",
            projectLead:lead._id,
            teamId:team._id,
            organisationId:req.user.organisationId,
            startDate:start,
            endDate:end,
            createdBy:req.user._id,
            members:[lead._id]
        })
    } catch (error) {
        if(error.code===11000){
            throw new ApiError(409,"This Team Already exist.");
        }
        throw error;
    }
    return res
    .status(200)
    .json(new ApiResponse(200,project,"Project created successfully."))
})


const getProjects=asyncHandler(async(req,res)=>{
    const page=Math.max(parseInt(req.query.page)||1,1);
    const limit=Math.min(Math.max(parseInt(req.query.limit)||10,1),50);
    const {search ,status,teamId}=req.query;
    
    const filter={organisationId:req.user.organisationId};
    if(status){
        if(!PROJECT_STATUS.includes(status)){
            throw new ApiError(400,"Invalid status filter.");
        }
        filter.status=status;
    }
    if(teamId){
        if(!isValidObjectId(teamId)){
            throw new ApiError(400,"Invalid team id.");
        }
        filter.teamId=teamId;
    }
    if(search && search.trim()){
        filter.name=new RegExp(escapeRegex(search.trim(),"i"))
    }

    if(!SEE_ALL_ROLES.includes(req.user.role)){
        const manageTeamIds=await Team.distinct('_id',{
            organisationId:req.user.organisationId,
            managerId:req.user._id
        })
        filter.$or = [{ members: req.user._id }, { teamId: { $in: managedTeamIds } }];
    }
    const [projects,total]=await Promise.all([
        Project.find(filter)
        .populate("teamId","name")
        .populate("projectLead","name username")
        .sort({createdAt:-1})
        .skip((page-1)*limit)
        .limit(limit)
        .lean(),
        Project.countDocuments(filter),
    ]);
    const data= projects.map((p)=>({
        _id: p._id,
    name: p.name,
    description: p.description,
    status: p.status,
    team: p.teamId,
    projectLead: p.projectLead,
    startDate: p.startDate,
    endDate: p.endDate,
    memberCount: p.members.length,

    }))
    return res
    .status(200)
    .json(new ApiResponse(200,{
        projects:data,
        pagination:{page,limit,total,totalPages:Math.ceil(total/limit)}
    }
    ,"Projects fetched successfully."
))
})

const getMyProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    organisationId: req.user.organisationId,
    members: req.user._id,
  })
    .populate("teamId", "name")
    .populate("projectLead", "name username")
    .sort({ createdAt: -1 })
    .lean();

  const data = projects.map((p) => ({
    _id: p._id,
    name: p.name,
    status: p.status,
    team: p.teamId,
    projectLead: p.projectLead,
    endDate: p.endDate,
  }));

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Your projects fetched successfully."));
});


const updateProject=asyncHandler(async(req,res)=>{
    const {project,team}=await loadProject(req,req.params.projectId);
    if(!canManageProject(req.user,project,team)){
        throw new ApiError(403,"You are not allowed to update project.")
    }
    const {name ,description,startDate,endDate}=req.body;
      if (
    name === undefined &&
    description === undefined &&
    startDate === undefined &&
    endDate === undefined
    ) {
      throw new ApiError(400, "Nothing to update.");
    }

    if (name !== undefined) {
      if (!String(name).trim()) throw new ApiError(400, "Project name cannot be empty.");
      project.name = String(name).trim();
    }
    if (description !== undefined) {
      project.description = String(description).trim();
    }
    if (startDate !== undefined) project.startDate = parseDate(startDate, "start date");
    if (endDate !== undefined) project.endDate = parseDate(endDate, "end date");
    checkDateOrder(project.startDate, project.endDate);

    try{
        await project.save();
    }catch(error){
        if(error.code===11000){
            throw new ApiError(409,"This team already has a project with this name.")
        }
        throw error;
    }
    return res
    .status(200)
    .json(new ApiResponse(200,project,"Project updated successfully."))

})


const updateProjectStatus=asyncHandler(async(req,res)=>{
    const {project,team}=await loadProject(req,req.params.projectId);
    if(!canManageProject(req.user,project,team)){
        throw new ApiError(403,"You are not allowed to change project status.");
    }
    const status=req.body;
    if(!PROJECT_STATUS.includes(status)){
        throw new ApiError(400,"Invalid project status.");
    }
    project.status=status;
    await project.save();
    return res
    .status(200)
    .json(new ApiResponse(200,{ _id: project._id, status },"Status changed successfully."))
})


const changeProjectLead=asyncHandler(async(req,res)=>{
    const { project, team } = await loadProject(req, req.params.projectId);
    if(!canManageTeam(req.user,team)){
      throw new ApiError(403,"You are not allowed to change project lead.")
    }
    const newLead= await loadTeamMember(req,team,req.body.projectLead)
    if(String(project.projectLead)===String(newLead._id)){
        throw new ApiError(400,"This user is already the projrct lead.");
    }
    await Project.updateOne({
        _id:project._id
    },{
        $set:{projectLead:newLead._id},$addToSet:{members: newLead._id}
    })

    return res
    .status(200)
    .json(new ApiResponse(200,null,"Project lead changed successfully."))

})
const addProjectMember=asyncHandler(async(req,res)=>{
    const {project, team}=await loadProject(req, req.params.projectId)
    if(!canManageProject(req.user,project,team)){
        throw new ApiError(403, "You are not allowed to remove members from this project.");
    }
    const user=await loadTeamMember(req,team,req.body.userId);
    if(project.members.some((id)=>String(id) === String(user._id))){
        throw new ApiError(409, "This user is already in the project.");
    }
     await Project.updateOne({ _id: project._id }, { $addToSet: { members: user._id } });

  return res.status(200).json(new ApiResponse(200, null, "Member added to the project."));

})
const removeProjectMember=asyncHandler(async(req,res)=>{
    const {userId}=req.params
    const {team,project}=await loadProject(req,req.params.projectId)

    if(!canManageProject(req.user,project,team)){
        throw new ApiError(403, "You are not allowed to remove members from this project.");
    }
    if(!isValidObjectId(userId)){
        throw new ApiError(400, "Invalid user id.");
    }
     if (String(project.projectLead) === String(userId)) {
    throw new ApiError(400, "The project lead cannot be removed. Change the lead first.");
  }
  if (!project.members.some((id) => String(id) === String(userId))) {
    throw new ApiError(404, "This user is not in the project.");
  }
  await Task.updateMany(
  { projectId: project._id, assignee: userId },
  { $set: { assignee: null } }
);
  await Project.updateOne({ _id: project._id }, { $pull: { members: userId } });

  return res.status(200).json(new ApiResponse(200, null, "Member removed from the project."));
})
const deleteProject = asyncHandler(async (req, res) => {
  const { project, team } = await loadProject(req, req.params.projectId);

  if (!canManageProject(req.user, project, team)) {
    throw new ApiError(403, "You are not allowed to delete this project.");
  }
  await Task.deleteMany({projectID:project._id});
  await Project.deleteOne({ _id: project._id });

  return res.status(200).json(new ApiResponse(200, null, "Project deleted successfully."));
});

export{
   createProject,
  getProjects,
  getMyProjects,
  updateProject,
  updateProjectStatus,
  changeProjectLead,
  addProjectMember,
  removeProjectMember,
  deleteProject, 
}