import { useState, useEffect } from "react";
import type { ChangeRolePayload, InviteMemberPayload, MembersListData } from "../types/user.types";
import { cancelInvite, ChangeUserRole, createUserViaOrganisation, getOrganisationMembers, resendInvite, toggleActive } from "../api/orgUsers.api";



export function useOrgMembers() {
  const [users, setUsers] = useState<MembersListData | null>();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);


  const fetchMembers = async () => {
    try {
      const data = await getOrganisationMembers();
      setUsers(data)
    } catch (error) {
      console.log("Failed to fetch members:", error);
    } finally {
      setLoading(false);
    }
  }



  useEffect(() => {
    fetchMembers();
  }, [])


  const createuser = async (payload: InviteMemberPayload) => {
    try {
      setCreating(true);

      const u = await createUserViaOrganisation(payload)
      await fetchMembers();
      return u;
    } finally {
      setCreating(false);

    }

  }

  const resend_invite = async (userId: string) => {
    return await resendInvite({ userId });
  }
  const cancel_invite = async (userId: string) => {
    const response = await cancelInvite({ userId });
    await fetchMembers()

    return response;
  }
  const toggle = async (userId: string) => {
    const response = await toggleActive({ userId });
    await fetchMembers()

    return response;
  }
  const changerole = async (userId: string,
    payload: ChangeRolePayload) => {
    const response = await ChangeUserRole(userId, payload);
    await fetchMembers()
    return response;
  }


  return {
    users, loading, createuser, creating, fetchMembers, resend_invite, toggle,
    cancel_invite, changerole

  }
}