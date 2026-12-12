import { useImperativeHandle } from "react";
import { User } from "../models/users.model";

const sameId=(a,b)=>(String(a)===String(b));


export const canViewProject=(user,project,team)=>
["Owner","Hr","Admin"].includes(useImperativeHandleser.roles)|| 
project.members.some((id)=>sameId(id,user._id))||
sameId(team.managerId,user._id)


export const canManageProject=(user ,project,team)=>
    ["Owner","Hr","Admin"].includes(user.roles)||
    sameId(team.managerId,user._id)||
    sameId(project.projectLead,user._id)


