import AsyncStorage from "@react-native-async-storage/async-storage";
import * as AppleAuthentication from "expo-apple-authentication";

const LOCAL_AUTH_USER_KEY = "cosmic-queue:local-auth-user";

export type LocalAuthUser = {
  email: string | null;
  fullName: AppleAuthentication.AppleAuthenticationFullName | null;
  id: string;
  provider: "apple";
  providerUserId: string;
  realUserStatus: AppleAuthentication.AppleAuthenticationUserDetectionStatus;
  signedInAt: string;
};

export async function signInWithAppleAndSaveLocally() {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL
    ]
  });
  const user = createLocalAppleUser(credential);

  await saveLocalAuthUser(user);

  return user;
}

export async function saveLocalAuthUser(user: LocalAuthUser) {
  await AsyncStorage.setItem(LOCAL_AUTH_USER_KEY, JSON.stringify(user));
}

export async function getLocalAuthUser() {
  const saved = await AsyncStorage.getItem(LOCAL_AUTH_USER_KEY);

  if (!saved) {
    return null;
  }

  try {
    const parsed = JSON.parse(saved) as unknown;
    return isLocalAuthUser(parsed) ? parsed : null;
  } catch (error) {
    console.warn(error);
    return null;
  }
}

export async function clearLocalAuthUser() {
  await AsyncStorage.removeItem(LOCAL_AUTH_USER_KEY);
}

export function isAppleSignInCanceled(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ERR_REQUEST_CANCELED"
  );
}

function createLocalAppleUser(
  credential: AppleAuthentication.AppleAuthenticationCredential
): LocalAuthUser {
  return {
    email: credential.email,
    fullName: credential.fullName,
    id: `apple:${credential.user}`,
    provider: "apple",
    providerUserId: credential.user,
    realUserStatus: credential.realUserStatus,
    signedInAt: new Date().toISOString()
  };
}

function isLocalAuthUser(value: unknown): value is LocalAuthUser {
  const user = value as Partial<LocalAuthUser>;

  return (
    user.provider === "apple" &&
    typeof user.id === "string" &&
    typeof user.providerUserId === "string" &&
    typeof user.signedInAt === "string"
  );
}
