export interface CommunityUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface PersistedFriendsState {
  friendIds: readonly string[];
  incomingRequestIds: readonly string[];
  outgoingRequestIds: readonly string[];
}
