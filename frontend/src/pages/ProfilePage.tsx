import {
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Group,
  Indicator,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
  UnstyledButton,
  useDirection,
} from "@mantine/core";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { RecipeCard } from "../components/RecipeCard.tsx";
import { useAuth } from "../context/AuthContext.tsx";
import { useFriends } from "../context/FriendsContext.tsx";
import { useRecipes } from "../context/RecipesContext.tsx";
import { extractFieldErrors } from "../schemas/authSchemas.ts";
import {
  createProfileSchema,
  PROFILE_BIO_MAX,
  PROFILE_DISPLAY_NAME_MAX,
} from "../schemas/profileSchemas.ts";
import type { ProfileFormValues } from "../schemas/profileSchemas.ts";
import { validatePhotoFile } from "../schemas/recipeSchemas.ts";
import type { CommunityUser } from "../types/friends.ts";
import { downscaleImageToDataUrl } from "../utils/imageUpload.ts";

interface ProfilePageProps {
  onSelectRecipe: (recipeId: string) => void;
  onShareRecipe: () => void;
  onBackHome: () => void;
}

type ProfileTab = "my-recipes" | "liked" | "friends";
type ProfileFieldKey = keyof ProfileFormValues;
type ProfileFieldErrors = Partial<Record<ProfileFieldKey, string>>;

const PROFILE_FIELDS = ["displayName", "bio"] as const satisfies readonly ProfileFieldKey[];

function isProfileTab(value: string | null): value is ProfileTab {
  return value === "my-recipes" || value === "liked" || value === "friends";
}

function getInitials(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FM";
  const first = words[0]?.charAt(0) ?? "";
  const second = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

function BackArrowIcon({ rtl }: { rtl: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: rtl ? "scaleX(-1)" : undefined }}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

function UserPlusIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" x2="19" y1="8" y2="14" />
      <line x1="22" x2="16" y1="11" y2="11" />
    </svg>
  );
}

function PresenceLabel({ isOnline, label }: { isOnline: boolean; label: string }) {
  return (
    <Group gap={5} wrap="nowrap">
      <Box
        component="span"
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          flexShrink: 0,
          backgroundColor: isOnline
            ? "var(--mantine-color-sage-filled)"
            : "var(--mantine-color-dimmed)",
          opacity: isOnline ? 1 : 0.55,
        }}
      />
      <Text size="xs" c={isOnline ? "sage" : "dimmed"} fw={isOnline ? 600 : 400}>
        {label}
      </Text>
    </Group>
  );
}

export function ProfilePage({ onSelectRecipe, onShareRecipe, onBackHome }: ProfilePageProps) {
  const { t } = useTranslation();
  const { dir } = useDirection();
  const { user, updateProfile } = useAuth();
  const { recipes, likedRecipeIds, toggleLike } = useRecipes();
  const {
    friends,
    incomingRequests,
    outgoingRequests,
    discoverableUsers,
    sendRequest,
    acceptRequest,
    declineRequest,
    cancelRequest,
    removeFriend,
  } = useFriends();

  const [activeTab, setActiveTab] = useState<ProfileTab>("my-recipes");
  const [friendSearchQuery, setFriendSearchQuery] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isProcessingAvatar, setIsProcessingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const myRecipes = useMemo(
    () => (user ? recipes.filter((recipe) => recipe.authorId === user.id) : []),
    [recipes, user],
  );

  const likedRecipes = useMemo(
    () => recipes.filter((recipe) => likedRecipeIds.has(recipe.id)),
    [recipes, likedRecipeIds],
  );

  const filteredDiscoverableUsers = useMemo<readonly CommunityUser[]>(() => {
    const normalized = friendSearchQuery.trim().toLowerCase().replace(/^@+/, "");
    return discoverableUsers.filter((member) => {
      if (
        user &&
        (member.id === user.id || member.username.toLowerCase() === user.username.toLowerCase())
      ) {
        return false;
      }
      if (!normalized) return true;
      return (
        member.displayName.toLowerCase().includes(normalized) ||
        member.username.toLowerCase().includes(normalized)
      );
    });
  }, [discoverableUsers, friendSearchQuery, user]);

  if (!user) return null;

  const totalPendingRequests = incomingRequests.length + outgoingRequests.length;

  function openEditModal() {
    if (!user) return;
    setDisplayName(user.displayName);
    setBio(user.bio ?? "");
    setAvatarUrl(user.avatarUrl);
    setFieldErrors({});
    setAvatarError(null);
    setEditModalOpen(true);
  }

  function closeEditModal() {
    setEditModalOpen(false);
    setAvatarError(null);
    setFieldErrors({});
  }

  function clearFieldError(field: ProfileFieldKey) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const validationError = validatePhotoFile(file, t);
    if (validationError) {
      setAvatarError(validationError);
      return;
    }

    setAvatarError(null);
    setIsProcessingAvatar(true);
    try {
      const optimized = await downscaleImageToDataUrl(file, 320, 0.85);
      setAvatarUrl(optimized);
    } catch {
      setAvatarError(t("recipeForm.validation.photoReadFailed"));
    } finally {
      setIsProcessingAvatar(false);
    }
  }

  function handleRemoveAvatar() {
    setAvatarUrl(null);
    setAvatarError(null);
  }

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const schema = createProfileSchema(t);
    const result = schema.safeParse({ displayName, bio });
    if (!result.success) {
      setFieldErrors(extractFieldErrors(result.error.issues, PROFILE_FIELDS));
      return;
    }

    updateProfile({
      displayName: result.data.displayName,
      bio: result.data.bio,
      avatarUrl,
    });
    setEditModalOpen(false);
  }

  function resolveMemberBio(member: CommunityUser): string {
    return t(`friends.bios.${member.id}`, { defaultValue: member.bio });
  }

  return (
    <Container size="lg" py="md">
      <Stack gap="lg">
        <Box>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<BackArrowIcon rtl={dir === "rtl"} />}
            onClick={onBackHome}
            style={{ paddingInlineStart: "0.25rem" }}
          >
            {t("nav.backHome")}
          </Button>
        </Box>

        <Paper
          shadow="sm"
          radius="lg"
          p={{ base: "md", sm: "xl" }}
          style={{ border: "var(--bistro-card-border)" }}
        >
          <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
            <Group align="center" gap="md" wrap="nowrap" style={{ minWidth: 0, flex: "1 1 240px" }}>
              <Indicator
                color="sage"
                size={13}
                offset={7}
                position="bottom-end"
                withBorder
                disabled={!user.isOnline}
              >
                <Avatar
                  src={user.avatarUrl}
                  alt={user.displayName}
                  size={74}
                  radius="xl"
                  color="honey"
                  style={{ border: "2px solid var(--mantine-color-default-border)" }}
                >
                  {getInitials(user.displayName)}
                </Avatar>
              </Indicator>

              <Stack gap={3} style={{ minWidth: 0, flex: 1 }}>
                <Title order={1} size="h2" style={{ lineHeight: 1.2, wordBreak: "break-word" }}>
                  {user.displayName}
                </Title>
                <Text size="sm" c="dimmed" truncate>
                  @{user.username}
                </Text>
                {user.bio ? (
                  <Text size="sm" mt={4} style={{ lineHeight: 1.55, wordBreak: "break-word" }}>
                    {user.bio}
                  </Text>
                ) : (
                  <Text size="sm" c="dimmed" fs="italic" mt={4}>
                    {t("profile.noBio")}
                  </Text>
                )}
              </Stack>
            </Group>

            <Button variant="default" size="sm" leftSection={<EditIcon />} onClick={openEditModal}>
              {t("profile.editButton")}
            </Button>
          </Group>

          <Divider my="md" />

          <Group gap="md" wrap="wrap" align="center">
            <UnstyledButton onClick={() => setActiveTab("my-recipes")}>
              <Group gap={6} wrap="nowrap">
                <Text fw={700} size="sm">
                  {myRecipes.length}
                </Text>
                <Text size="sm" c="dimmed">
                  {t("profile.stats.recipes")}
                </Text>
              </Group>
            </UnstyledButton>

            <Text size="sm" c="dimmed" aria-hidden="true">
              ·
            </Text>

            <UnstyledButton onClick={() => setActiveTab("liked")}>
              <Group gap={6} wrap="nowrap">
                <Text fw={700} size="sm">
                  {likedRecipes.length}
                </Text>
                <Text size="sm" c="dimmed">
                  {t("profile.stats.liked")}
                </Text>
              </Group>
            </UnstyledButton>

            <Text size="sm" c="dimmed" aria-hidden="true">
              ·
            </Text>

            <UnstyledButton onClick={() => setActiveTab("friends")}>
              <Group gap={6} wrap="nowrap">
                <Text fw={700} size="sm">
                  {friends.length}
                </Text>
                <Text size="sm" c="dimmed">
                  {t("profile.stats.friends")}
                </Text>
              </Group>
            </UnstyledButton>
          </Group>
        </Paper>

        <Tabs
          value={activeTab}
          onChange={(value) => {
            if (isProfileTab(value)) {
              setActiveTab(value);
            }
          }}
          keepMounted={false}
          style={{ minWidth: 0 }}
        >
          <Tabs.List mb="lg">
            <Tabs.Tab
              value="my-recipes"
              style={{
                fontWeight: activeTab === "my-recipes" ? 600 : 500,
                color:
                  activeTab === "my-recipes"
                    ? "var(--mantine-color-text)"
                    : "var(--mantine-color-dimmed)",
              }}
            >
              {t("profile.tabs.myRecipes")}
            </Tabs.Tab>

            <Tabs.Tab
              value="liked"
              style={{
                fontWeight: activeTab === "liked" ? 600 : 500,
                color:
                  activeTab === "liked"
                    ? "var(--mantine-color-text)"
                    : "var(--mantine-color-dimmed)",
              }}
            >
              {t("profile.tabs.likedRecipes")}
            </Tabs.Tab>

            <Tabs.Tab
              value="friends"
              style={{
                fontWeight: activeTab === "friends" ? 600 : 500,
                color:
                  activeTab === "friends"
                    ? "var(--mantine-color-text)"
                    : "var(--mantine-color-dimmed)",
              }}
              rightSection={
                incomingRequests.length > 0 ? (
                  <Box
                    component="span"
                    aria-label={t("friends.incomingBadgeAria", {
                      count: incomingRequests.length,
                    })}
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      backgroundColor: "var(--mantine-primary-color-filled)",
                      display: "inline-block",
                    }}
                  />
                ) : undefined
              }
            >
              {t("profile.tabs.friends")}
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="my-recipes">
            {myRecipes.length > 0 ? (
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
                {myRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    liked={likedRecipeIds.has(recipe.id)}
                    onToggleLike={toggleLike}
                    onSelect={onSelectRecipe}
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Paper
                shadow="sm"
                radius="lg"
                p="xl"
                ta="center"
                style={{ border: "var(--bistro-card-border)" }}
              >
                <Stack align="center" gap="sm">
                  <Title order={3}>{t("profile.emptyMyRecipesTitle")}</Title>
                  <Text size="sm" c="dimmed" maw={420}>
                    {t("profile.emptyMyRecipesDescription")}
                  </Text>
                  <Button mt="xs" onClick={onShareRecipe}>
                    {t("nav.shareRecipe")}
                  </Button>
                </Stack>
              </Paper>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="liked">
            {likedRecipes.length > 0 ? (
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
                {likedRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    liked={likedRecipeIds.has(recipe.id)}
                    onToggleLike={toggleLike}
                    onSelect={onSelectRecipe}
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Paper
                shadow="sm"
                radius="lg"
                p="xl"
                ta="center"
                style={{ border: "var(--bistro-card-border)" }}
              >
                <Stack align="center" gap="sm">
                  <Title order={3}>{t("profile.emptyLikedTitle")}</Title>
                  <Text size="sm" c="dimmed" maw={420}>
                    {t("profile.emptyLikedDescription")}
                  </Text>
                  <Button variant="light" mt="xs" onClick={onBackHome}>
                    {t("profile.exploreRecipes")}
                  </Button>
                </Stack>
              </Paper>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="friends">
            <Stack gap="xl">
              {totalPendingRequests > 0 && (
                <Stack gap="sm">
                  <Group gap="xs" align="center">
                    <Title order={3} size="h4">
                      {t("friends.pendingTitle")}
                    </Title>
                    <Badge size="sm" variant="light" color="honey" radius="xl">
                      {totalPendingRequests}
                    </Badge>
                  </Group>

                  {incomingRequests.length > 0 && (
                    <Stack gap="xs">
                      <Text size="xs" fw={600} c="dimmed" tt="uppercase">
                        {t("friends.incomingSubtitle")}
                      </Text>
                      {incomingRequests.map((member) => (
                        <Paper
                          key={member.id}
                          shadow="xs"
                          radius="md"
                          p="md"
                          style={{ border: "var(--bistro-card-border)" }}
                        >
                          <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                            <Group
                              gap="sm"
                              wrap="nowrap"
                              style={{ minWidth: 0, flex: "1 1 200px" }}
                            >
                              <Indicator
                                color={member.isOnline ? "sage" : "gray"}
                                size={10}
                                offset={3}
                                position="bottom-end"
                                withBorder
                              >
                                <Avatar
                                  src={member.avatarUrl}
                                  alt={member.displayName}
                                  size={44}
                                  radius="xl"
                                  color="honey"
                                >
                                  {getInitials(member.displayName)}
                                </Avatar>
                              </Indicator>
                              <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                                <Text fw={600} size="sm" truncate>
                                  {member.displayName}
                                </Text>
                                <Text size="xs" c="dimmed" truncate>
                                  @{member.username}
                                </Text>
                                <Text size="xs" c="dimmed" lineClamp={1}>
                                  {resolveMemberBio(member)}
                                </Text>
                              </Stack>
                            </Group>

                            <Group gap="xs" wrap="nowrap">
                              <Button
                                size="xs"
                                variant="filled"
                                color="sage"
                                onClick={() => acceptRequest(member.id)}
                              >
                                {t("friends.accept")}
                              </Button>
                              <Button
                                size="xs"
                                variant="default"
                                onClick={() => declineRequest(member.id)}
                              >
                                {t("friends.decline")}
                              </Button>
                            </Group>
                          </Group>
                        </Paper>
                      ))}
                    </Stack>
                  )}

                  {outgoingRequests.length > 0 && (
                    <Stack gap="xs">
                      <Text size="xs" fw={600} c="dimmed" tt="uppercase">
                        {t("friends.outgoingSubtitle")}
                      </Text>
                      {outgoingRequests.map((member) => (
                        <Paper
                          key={member.id}
                          shadow="xs"
                          radius="md"
                          p="md"
                          style={{ border: "var(--bistro-card-border)" }}
                        >
                          <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                            <Group
                              gap="sm"
                              wrap="nowrap"
                              style={{ minWidth: 0, flex: "1 1 200px" }}
                            >
                              <Indicator
                                color={member.isOnline ? "sage" : "gray"}
                                size={10}
                                offset={3}
                                position="bottom-end"
                                withBorder
                              >
                                <Avatar
                                  src={member.avatarUrl}
                                  alt={member.displayName}
                                  size={44}
                                  radius="xl"
                                  color="honey"
                                >
                                  {getInitials(member.displayName)}
                                </Avatar>
                              </Indicator>
                              <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                                <Group gap="xs" wrap="wrap">
                                  <Text fw={600} size="sm" truncate>
                                    {member.displayName}
                                  </Text>
                                  <Badge size="xs" variant="light" color="honey" radius="xl">
                                    {t("friends.requestSentBadge")}
                                  </Badge>
                                </Group>
                                <Text size="xs" c="dimmed" truncate>
                                  @{member.username}
                                </Text>
                              </Stack>
                            </Group>

                            <Button
                              size="xs"
                              variant="default"
                              onClick={() => cancelRequest(member.id)}
                            >
                              {t("friends.cancelRequest")}
                            </Button>
                          </Group>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </Stack>
              )}

              <Stack gap="sm">
                <Group gap="xs" align="center">
                  <Title order={3} size="h4">
                    {t("friends.myFriendsTitle")}
                  </Title>
                  <Text size="sm" c="dimmed">
                    ({friends.length})
                  </Text>
                </Group>

                {friends.length > 0 ? (
                  <Stack gap="xs">
                    {friends.map((friend) => (
                      <Paper
                        key={friend.id}
                        shadow="xs"
                        radius="md"
                        p="md"
                        style={{ border: "var(--bistro-card-border)" }}
                      >
                        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0, flex: "1 1 200px" }}>
                            <Indicator
                              color={friend.isOnline ? "sage" : "gray"}
                              size={10}
                              offset={3}
                              position="bottom-end"
                              withBorder
                            >
                              <Avatar
                                src={friend.avatarUrl}
                                alt={friend.displayName}
                                size={44}
                                radius="xl"
                                color="honey"
                              >
                                {getInitials(friend.displayName)}
                              </Avatar>
                            </Indicator>

                            <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                              <Group gap="xs" wrap="wrap" align="center">
                                <Text fw={600} size="sm" truncate>
                                  {friend.displayName}
                                </Text>
                                <PresenceLabel
                                  isOnline={friend.isOnline}
                                  label={
                                    friend.isOnline ? t("friends.online") : t("friends.offline")
                                  }
                                />
                              </Group>
                              <Text size="xs" c="dimmed" truncate>
                                @{friend.username}
                              </Text>
                            </Stack>
                          </Group>

                          <Button
                            size="xs"
                            variant="subtle"
                            color="red"
                            onClick={() => removeFriend(friend.id)}
                          >
                            {t("friends.remove")}
                          </Button>
                        </Group>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Paper
                    shadow="xs"
                    radius="md"
                    p="lg"
                    ta="center"
                    style={{ border: "var(--bistro-card-border)" }}
                  >
                    <Text size="sm" c="dimmed">
                      {t("friends.emptyFriends")}
                    </Text>
                  </Paper>
                )}
              </Stack>

              <Stack gap="sm">
                <Title order={3} size="h4">
                  {t("friends.findCooksTitle")}
                </Title>

                <TextInput
                  value={friendSearchQuery}
                  onChange={(event) => setFriendSearchQuery(event.currentTarget.value)}
                  placeholder={t("friends.searchPlaceholder")}
                  aria-label={t("friends.searchLabel")}
                  leftSection={<SearchIcon />}
                  size="sm"
                />

                {filteredDiscoverableUsers.length > 0 ? (
                  <Stack gap="xs">
                    {filteredDiscoverableUsers.map((cook) => (
                      <Paper
                        key={cook.id}
                        shadow="xs"
                        radius="md"
                        p="md"
                        style={{ border: "var(--bistro-card-border)" }}
                      >
                        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0, flex: "1 1 200px" }}>
                            <Indicator
                              color={cook.isOnline ? "sage" : "gray"}
                              size={10}
                              offset={3}
                              position="bottom-end"
                              withBorder
                            >
                              <Avatar
                                src={cook.avatarUrl}
                                alt={cook.displayName}
                                size={44}
                                radius="xl"
                                color="honey"
                              >
                                {getInitials(cook.displayName)}
                              </Avatar>
                            </Indicator>

                            <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                              <Text fw={600} size="sm" truncate>
                                {cook.displayName}
                              </Text>
                              <Text size="xs" c="dimmed" truncate>
                                @{cook.username}
                              </Text>
                              <Text size="xs" c="dimmed" lineClamp={1}>
                                {resolveMemberBio(cook)}
                              </Text>
                            </Stack>
                          </Group>

                          <Button
                            size="xs"
                            variant="filled"
                            color="honey"
                            leftSection={<UserPlusIcon />}
                            onClick={() => sendRequest(cook.id)}
                          >
                            {t("friends.addFriend")}
                          </Button>
                        </Group>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Paper
                    shadow="xs"
                    radius="md"
                    p="lg"
                    ta="center"
                    style={{ border: "var(--bistro-card-border)" }}
                  >
                    <Text size="sm" c="dimmed">
                      {friendSearchQuery.trim().length > 0
                        ? t("friends.noSearchResults")
                        : t("friends.allConnected")}
                    </Text>
                  </Paper>
                )}
              </Stack>
            </Stack>
          </Tabs.Panel>
        </Tabs>
      </Stack>

      <Modal
        opened={editModalOpen}
        onClose={closeEditModal}
        title={t("profile.editModal.title")}
        size="md"
      >
        <form noValidate onSubmit={handleSaveProfile}>
          <Stack gap="md">
            <Stack gap="xs">
              <Text size="sm" fw={500}>
                {t("profile.editModal.avatarLabel")}
              </Text>

              <Group gap="md" align="center" wrap="wrap">
                <Avatar
                  src={avatarUrl}
                  alt={displayName || user.displayName}
                  size={68}
                  radius="xl"
                  color="honey"
                  style={{ border: "2px solid var(--mantine-color-default-border)" }}
                >
                  {getInitials(displayName || user.displayName)}
                </Avatar>

                <Stack gap={6} style={{ flex: "1 1 180px" }}>
                  <Group gap="xs" wrap="wrap">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => void handleAvatarChange(event)}
                      style={{ display: "none" }}
                    />
                    <Button
                      type="button"
                      variant="default"
                      size="xs"
                      leftSection={<UploadIcon />}
                      loading={isProcessingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {avatarUrl
                        ? t("profile.editModal.changeAvatar")
                        : t("profile.editModal.uploadAvatar")}
                    </Button>
                    {avatarUrl && (
                      <Button
                        type="button"
                        variant="subtle"
                        color="red"
                        size="xs"
                        onClick={handleRemoveAvatar}
                      >
                        {t("profile.editModal.removeAvatar")}
                      </Button>
                    )}
                  </Group>
                  <Text size="xs" c="dimmed">
                    {t("profile.editModal.avatarHint")}
                  </Text>
                </Stack>
              </Group>

              {avatarError && (
                <Text size="xs" c="red" role="alert">
                  {avatarError}
                </Text>
              )}
            </Stack>

            <TextInput
              label={t("profile.editModal.displayNameLabel")}
              placeholder={t("profile.editModal.displayNamePlaceholder")}
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.currentTarget.value);
                clearFieldError("displayName");
              }}
              error={fieldErrors.displayName}
              maxLength={PROFILE_DISPLAY_NAME_MAX}
              required
            />

            <Stack gap={4}>
              <Textarea
                label={t("profile.editModal.bioLabel")}
                placeholder={t("profile.editModal.bioPlaceholder")}
                value={bio}
                onChange={(event) => {
                  setBio(event.currentTarget.value);
                  clearFieldError("bio");
                }}
                error={fieldErrors.bio}
                minRows={3}
                maxRows={5}
                autosize
              />
              <Group justify="flex-end">
                <Text size="xs" c={bio.trim().length > PROFILE_BIO_MAX ? "red" : "dimmed"}>
                  {t("profile.editModal.bioCounter", {
                    current: bio.length,
                    max: PROFILE_BIO_MAX,
                  })}
                </Text>
              </Group>
            </Stack>

            <Group justify="flex-end" gap="sm" mt="xs">
              <Button type="button" variant="default" onClick={closeEditModal}>
                {t("profile.editModal.cancel")}
              </Button>
              <Button type="submit" disabled={isProcessingAvatar}>
                {t("profile.editModal.save")}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Container>
  );
}
