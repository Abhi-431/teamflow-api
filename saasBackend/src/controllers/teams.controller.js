import mongoose, { isValidObjectId } from "mongoose";
import { ApiError } from "../utility/ApiError.js";
import { asyncHandler } from "../utility/AsyncHandler.js";
import { User } from "../models/users.model.js";
import { Team } from "../models/team.model.js";
import { ApiResponse } from "../utility/ApiResponse.js";
import { canManageTeam, canViewTeam } from "../utility/teamAccess.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


const MANAGER_ROLES = ["Manager", "Admin", "Owner"];
const SEE_ALL_ROLES = ["Owner", "Admin", "Hr"];
const loadUsableUser=async (req,userId) => {
    if(!isValidObjectId(userId)){
        throw new ApiError(400,"Invalid userId .");
    }
    const user=await User.findOne({
        _id:userId,
        organizationId:req.user.organizationId,
    }).select("name role mustChangePassword isActive" );
    if(!user){
        throw new ApiError(404, "User not found");
    }
    if(user.mustChangePassword || user.isActive===false){
        throw new ApiError(400,"Pending or deactivated users cannot be added to a team.");
        
    }
    return user;
}
const loadTeams=async(req,teamId)=>{
    if(!isValidObjectId(teamId)){
        throw new ApiError(400,"Invalid team id .")
    }
    const team= await Team.findOne({
        _id:teamId,
        organisationId:req.user.organisationId
    })
     if (!team) {
    throw new ApiError(404, "Team not found.");
  }
    return team;
}
const createTeam=asyncHandler(async(req,res)=>{
    const {name,description,managerId}=req.body;
    if(!name || !String(name).trim()){
        throw new ApiError(400,"Organisation name is required."); 
    }
    if(!managerId){
        throw new ApiError(400,"Manager is required for creating a team .");
    }
    console.log("Ho")
    const manager= await loadUsableUser(req, managerId);
    console.log("Hello")
    if(!MANAGER_ROLES.includes(manager.role)){
        throw new ApiError(400,"This user cannot be a team manager .");
    }
    let team;
    try {
        team =await Team.create({
            name:String(name).trim(),
            description:description?String(description).trim() : "",
            organisationId:req.user.organisationId,
            managerId:manager._id,
            members:[manager._id]
        })
    } catch (error) {
        if(error.code===11000){
            throw new ApiError(409,"Team with this name already exists. ");
        }
        throw error;
    }
    return res
    .status(200)
    .json(new ApiResponse(200,team,"Team created successfully."))
})


const getTeams=asyncHandler(async(req, res)=>{
    const filter={organisationId:req.user.organisationId};
    const {search}=req.query
    if(search && search.trim()){
        filter.name=new RegExp(escapeRegex(search.trim(),"i"));
    }
    if(!SEE_ALL_ROLES.includes(req.user.role)){
        filter.members=req.user._id;
    }
    const teams = await Team.find(filter)
    .populate("managerId", "name username")
    .populate("members", "name username role")
    .sort({ createdAt: -1 });

  const data = teams.map((t) => ({
    _id: t._id,
    name: t.name,
    description: t.description,
    manager: t.managerId,
    members: t.members,
    memberCount: t.members.length,
  }));

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Teams fetched successfully."));
})
const getMyTeams = asyncHandler(async (req, res) => {
    console.log("me:", req.user._id, "| org:", req.user.organisationId);
console.log("all teams in org:", await Team.countDocuments({ organisationId: req.user.organisationId }));
  const teams = await Team.find({
    organisationId: req.user.organisationId,
    $or: [{ members: req.user._id }, { managerId: req.user._id }],
  })
    .populate("managerId", "name username")
    .populate("members","name username")
    .sort({ name: 1 })
    .lean();
    console.log(teams)

  const data = teams.map((t) => ({
    _id: t._id,
    name: t.name,
    description: t.description,
    manager: t.managerId,
    members:t.members,
    memberCount: t.members.length,
  }));

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Your teams fetched successfully."));
});

const getTeamById=asyncHandler(async(req,res)=>{
    const team=await loadTeams(req,req.params.teamId);

    if(!canViewTeam(req.user,team)){
        throw new ApiError(403,"You are not allowed to view this team")
    }
    await team.populate([
            { path: "managerId", select: "name username email" },
            { path: "members", select: "name username email role" },
    ])
    return res
    .status(200)
    .json(new ApiResponse(200, team, "Team fetched successfully."));
})

const updateTeam=asyncHandler(async (req,res) => {
    const team =await loadTeams(req,req.params.teamId);
    
    if(!canManageTeam(req.user,team)){
        throw new ApiError(403,"you are not allowed to edit this team.");
    }
    const {name ,description}=req.body;
    if(name=== undefined && description=== undefined){
        throw new ApiError(400,"Nothing is here to update."); 
    }
    if(name!==undefined){
        if(!String(name).trim())throw new ApiError(400,"Team name cannot be empty.");
        team.name=String(name).trim();
    }
    if(description !== undefined){
        team.description=String(description).trim()
    }
    try {
        await team.save()

    } catch (error) {
         if (error.code === 11000) {
      throw new ApiError(409, "A team with this name already exists.");
    }
    throw error;
    }
    return res
    .status(200)
    .json(new ApiResponse(200, team, "Team updated successfully."));
})

const deleteTeam=asyncHandler(async(req,res)=>{
    const team= await loadTeams(req,req.params.teamId);
    await Team.findOneAndDelete({_id:team._id})
    return res
    .status(200)
    .json(new ApiResponse(200,null,"Team deleted successfully."))
})

const addMember=asyncHandler(async(req,res)=>{
    const team=await loadTeams(req,req.params.teamId);
    if(!canManageTeam(req.user,team)){
        throw new ApiError(403,"You are not allowed to add members to this team.");
    }
    const user =await loadUsableUser(req,req.body.userId);
    if(team.members.some((id)=>String(id)===String(user._id))){
        throw new ApiError(409 ,"this user is already in team.")
    }
    if(user.role==="Employee"){
        const inAnotherTeam=await Team.exists({
            organisationId:req.user.organisationId,
            members:user._id,
            _id:{$ne:team._id},
        })
        if(inAnotherTeam){
            throw new ApiError(409,"This employee already exist in another team.")
        }
    }
    await Team.updateOne({ _id: team._id }, { $addToSet: { members: user._id } });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Member added to the team."));
})

const removeMember=asyncHandler(async (req,res) => {
    const {userId}=req.params;
    const team=await loadTeams(req,req.params.teamId);
    if(!canManageTeam(req.user,team)){
        throw new ApiError(400,"You are not allowed to remove any member.")
    }
    if(!isValidObjectId(userId)){
        throw new ApiError(400,"Invalid user ID."); 
    }
    if(String(team.managerId)===String(userId)){
        throw new ApiError(400,"Team manager can't be remover.Change manager first . ");
    }
    if(!team.members.some((id)=>String(id)===String(userId))){
        throw new ApiError(404,"This user is not in the team .")
    }
    if (await Project.exists({ teamId: team._id, projectLead: userId })) {
    throw new ApiError(400, "This user leads a project in this team. Change the project lead first.");
  }
    const projectIds = await Project.distinct("_id", {
  organisationId: req.user.organisationId,
  teamId: team._id,
});
await Task.updateMany(
  { projectId: { $in: projectIds }, assignee: userId },
  { $set: { assignee: null } }
);
await Project.updateMany(
    { _id: { $in: projectIds } },
    { $pull: { members: userId } }
  );
    await Team.updateOne({
        _id:team._id
    },{
        $pull:{members:userId}
    })
    return res
    .status(200)
    .json(new ApiResponse(200,null,"Member removed successfully."))
})


const changeTeamManager=asyncHandler(async (req,res) => {
    const team=await loadTeams(req, req.params.temaId);
    const newManager=await loadUsableUser(req,req.body.managerId);
    if(!MANAGER_ROLES.includes(newManager.role)){
        throw new ApiError(400,"This user cannot be a team manager.");
    }
    if(String(team.managerId)===String(newManager._id)){
        throw new ApiError(400,"This user is already a manager of this team.");
    }
    await Team.updateOne(
        {_id:team._id},
        {$set:{managerId:newManager._id},$addToSet:{members:newManager._id}}
    )
    return res
    .status(200)
    .json(new ApiResponse(200,null,"Manager changed successfully."))
})


export{

    createTeam,
    getMyTeams,
    getTeams,
    getTeamById,
    updateTeam,
    deleteTeam,
    removeMember,
    addMember,
    changeTeamManager
}
    