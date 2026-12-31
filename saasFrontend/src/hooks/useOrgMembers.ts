import { useState,useEffect } from "react";
import type { MembersListData } from "../types/user.types";
import { getOrganisationMembers } from "../api/orgUsers.api";



function useOrgMembers(){
    const [users,setUsers]=useState<MembersListData|null>();
    const [loading,setLoading]=useState(true);

    useEffect(()=>{
         let active=true;
         getOrganisationMembers()
         .then((u)=>active && setUsers(u))
         .catch(()=>active && setUsers(null))
         .finally(() => active && setLoading(false));
       return ()=>{
         active=false;
       }
       },[])

       const createuser=async()=>{

       }
}