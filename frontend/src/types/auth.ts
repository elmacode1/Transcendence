export interface AuthUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  bio?: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface ProfileUpdatePayload {
  displayName: string;
  bio: string;
  avatarUrl: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}
