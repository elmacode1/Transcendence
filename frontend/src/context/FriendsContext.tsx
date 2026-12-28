import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { z } from "zod";
import type { CommunityUser, PersistedFriendsState } from "../types/friends.ts";

const FRIENDS_STORAGE_KEY = "feedme.friends.state.v1";

export const MOCK_COMMUNITY_USERS: readonly CommunityUser[] = [
  {
    id: "seed_nadia",
    username: "nadia_benali",
    displayName: "Nadia Benali",
    bio: "Slow-simmered Moroccan classics, warm spices, and family table stories.",
    avatarUrl: null,
    isOnline: true,
  },
  {
    id: "seed_marco",
    username: "marco_rossi",
    displayName: "Marco Rossi",
    bio: "Roman pasta purist obsessed with bronze-die noodles and cracked black pepper.",
    avatarUrl: null,
    isOnline: true,
  },
  {
    id: "seed_kenji",
    username: "kenji_sato",
    displayName: "Kenji Sato",
    bio: "Simmering rich broths, balancing miso blends, and chasing the perfect soft egg.",
    avatarUrl: null,
    isOnline: false,
  },
  {
    id: "seed_claire",
    username: "claire_moreau",
    displayName: "Claire Moreau",
    bio: "Seasonal Provençal vegetables, fragrant thyme, and crusty sourdough loaves.",
    avatarUrl: null,
    isOnline: true,
  },
  {
    id: "seed_mateo",
    username: "mateo_silva",
    displayName: "Mateo Silva",
    bio: "Warm corn tortillas, smoky chipotle salsas, and bright weeknight slaws.",
    avatarUrl: null,
    isOnline: false,
  },
  {
    id: "seed_layla",
    username: "layla_haddad",
    displayName: "Layla Haddad",
    bio: "Mediterranean brunch skillets, toasted cumin, and sharing plates with friends.",
    avatarUrl: null,
    isOnline: true,
  },
];

const DEFAULT_FRIENDS_STATE: PersistedFriendsState = {
  friendIds: ["seed_nadia", "seed_kenji"],
  incomingRequestIds: ["seed_layla"],
  outgoingRequestIds: [],
};

const VALID_COMMUNITY_IDS = new Set<string>(MOCK_COMMUNITY_USERS.map((member) => member.id));

const storedFriendsStateSchema = z.object({
  friendIds: z.array(z.string().min(1)),
  incomingRequestIds: z.array(z.string().min(1)),
  outgoingRequestIds: z.array(z.string().min(1)),
});

function sanitizeFriendsState(raw: PersistedFriendsState): PersistedFriendsState {
  const seen = new Set<string>();
  const pickValidUnique = (ids: readonly string[]): string[] => {
    const result: string[] = [];
    for (const id of ids) {
      if (!VALID_COMMUNITY_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);
      result.push(id);
    }
    return result;
  };

  return {
    friendIds: pickValidUnique(raw.friendIds),
    incomingRequestIds: pickValidUnique(raw.incomingRequestIds),
    outgoingRequestIds: pickValidUnique(raw.outgoingRequestIds),
  };
}

function loadInitialFriendsState(): PersistedFriendsState {
  try {
    const raw = window.localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (!raw) return DEFAULT_FRIENDS_STATE;
    const parsed: unknown = JSON.parse(raw);
    const validated = storedFriendsStateSchema.safeParse(parsed);
    if (!validated.success) {
      window.localStorage.removeItem(FRIENDS_STORAGE_KEY);
      return DEFAULT_FRIENDS_STATE;
    }
    return sanitizeFriendsState(validated.data);
  } catch {
    return DEFAULT_FRIENDS_STATE;
  }
}

function persistFriendsState(state: PersistedFriendsState): void {
  try {
    window.localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Guard QuotaExceededError or private-browsing storage restrictions gracefully.
  }
}

export interface FriendsContextValue {
  directory: readonly CommunityUser[];
  friends: readonly CommunityUser[];
  incomingRequests: readonly CommunityUser[];
  outgoingRequests: readonly CommunityUser[];
  discoverableUsers: readonly CommunityUser[];
  sendRequest: (userId: string) => void;
  acceptRequest: (userId: string) => void;
  declineRequest: (userId: string) => void;
  cancelRequest: (userId: string) => void;
  removeFriend: (userId: string) => void;
}

const FriendsContext = createContext<FriendsContextValue | null>(null);

interface FriendsProviderProps {
  children: ReactNode;
}

export function FriendsProvider({ children }: FriendsProviderProps) {
  const [state, setState] = useState<PersistedFriendsState>(() => loadInitialFriendsState());

  const userById = useMemo(
    () => new Map<string, CommunityUser>(MOCK_COMMUNITY_USERS.map((member) => [member.id, member])),
    [],
  );

  const friends = useMemo<readonly CommunityUser[]>(
    () =>
      state.friendIds
        .map((id) => userById.get(id))
        .filter((member): member is CommunityUser => member !== undefined),
    [state.friendIds, userById],
  );

  const incomingRequests = useMemo<readonly CommunityUser[]>(
    () =>
      state.incomingRequestIds
        .map((id) => userById.get(id))
        .filter((member): member is CommunityUser => member !== undefined),
    [state.incomingRequestIds, userById],
  );

  const outgoingRequests = useMemo<readonly CommunityUser[]>(
    () =>
      state.outgoingRequestIds
        .map((id) => userById.get(id))
        .filter((member): member is CommunityUser => member !== undefined),
    [state.outgoingRequestIds, userById],
  );

  const discoverableUsers = useMemo<readonly CommunityUser[]>(() => {
    const excluded = new Set<string>([
      ...state.friendIds,
      ...state.incomingRequestIds,
      ...state.outgoingRequestIds,
    ]);
    return MOCK_COMMUNITY_USERS.filter((member) => !excluded.has(member.id));
  }, [state.friendIds, state.incomingRequestIds, state.outgoingRequestIds]);

  const sendRequest = useCallback((userId: string): void => {
    // TODO: replace with real /api/friends/requests call
    if (!VALID_COMMUNITY_IDS.has(userId)) return;
    setState((prev) => {
      if (
        prev.friendIds.includes(userId) ||
        prev.incomingRequestIds.includes(userId) ||
        prev.outgoingRequestIds.includes(userId)
      ) {
        return prev;
      }
      const next: PersistedFriendsState = {
        friendIds: prev.friendIds,
        incomingRequestIds: prev.incomingRequestIds,
        outgoingRequestIds: [userId, ...prev.outgoingRequestIds],
      };
      persistFriendsState(next);
      return next;
    });
  }, []);

  const acceptRequest = useCallback((userId: string): void => {
    // TODO: replace with real /api/friends/requests/:id/accept call
    setState((prev) => {
      if (!prev.incomingRequestIds.includes(userId)) return prev;
      const next: PersistedFriendsState = {
        friendIds: prev.friendIds.includes(userId) ? prev.friendIds : [userId, ...prev.friendIds],
        incomingRequestIds: prev.incomingRequestIds.filter((id) => id !== userId),
        outgoingRequestIds: prev.outgoingRequestIds.filter((id) => id !== userId),
      };
      persistFriendsState(next);
      return next;
    });
  }, []);

  const declineRequest = useCallback((userId: string): void => {
    // TODO: replace with real /api/friends/requests/:id/decline call
    setState((prev) => {
      if (!prev.incomingRequestIds.includes(userId)) return prev;
      const next: PersistedFriendsState = {
        friendIds: prev.friendIds,
        incomingRequestIds: prev.incomingRequestIds.filter((id) => id !== userId),
        outgoingRequestIds: prev.outgoingRequestIds,
      };
      persistFriendsState(next);
      return next;
    });
  }, []);

  const cancelRequest = useCallback((userId: string): void => {
    // TODO: replace with real /api/friends/requests/:id/cancel call
    setState((prev) => {
      if (!prev.outgoingRequestIds.includes(userId)) return prev;
      const next: PersistedFriendsState = {
        friendIds: prev.friendIds,
        incomingRequestIds: prev.incomingRequestIds,
        outgoingRequestIds: prev.outgoingRequestIds.filter((id) => id !== userId),
      };
      persistFriendsState(next);
      return next;
    });
  }, []);

  const removeFriend = useCallback((userId: string): void => {
    // TODO: replace with real /api/friends/:id DELETE call
    setState((prev) => {
      if (!prev.friendIds.includes(userId)) return prev;
      const next: PersistedFriendsState = {
        friendIds: prev.friendIds.filter((id) => id !== userId),
        incomingRequestIds: prev.incomingRequestIds,
        outgoingRequestIds: prev.outgoingRequestIds,
      };
      persistFriendsState(next);
      return next;
    });
  }, []);

  const value = useMemo<FriendsContextValue>(
    () => ({
      directory: MOCK_COMMUNITY_USERS,
      friends,
      incomingRequests,
      outgoingRequests,
      discoverableUsers,
      sendRequest,
      acceptRequest,
      declineRequest,
      cancelRequest,
      removeFriend,
    }),
    [
      friends,
      incomingRequests,
      outgoingRequests,
      discoverableUsers,
      sendRequest,
      acceptRequest,
      declineRequest,
      cancelRequest,
      removeFriend,
    ],
  );

  return <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>;
}

export function useFriends(): FriendsContextValue {
  const context = useContext(FriendsContext);
  if (!context) {
    throw new Error("useFriends must be used within a FriendsProvider");
  }
  return context;
}
