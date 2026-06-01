import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as AppleAuthentication from "expo-apple-authentication";
import { useEffect, useState } from "react";
import { Alert, Image, Text, View } from "react-native";
import { BottomAction } from "../components/layout/BottomAction";
import { Screen } from "../components/layout/Screen";
import {
  isAppleSignInCanceled,
  signInWithAppleAndSaveLocally,
} from "../lib/auth/localAuth";
import type { RootStackParamList } from "../navigation/types";
import { useScreenStyles } from "../styles/appStyles";

type IntroScreenProps = NativeStackScreenProps<RootStackParamList, "Intro">;

export function IntroScreen({ navigation }: IntroScreenProps) {
  const styles = useScreenStyles();
  const [isAppleSignInAvailable, setIsAppleSignInAvailable] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    let isMounted = true;

    AppleAuthentication.isAvailableAsync()
      .then((available) => {
        if (isMounted) {
          setIsAppleSignInAvailable(available);
        }
      })
      .catch((error) => {
        console.warn(error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAppleSignIn() {
    if (isSigningIn) {
      return;
    }

    setIsSigningIn(true);

    try {
      await signInWithAppleAndSaveLocally();
      navigation.navigate("BirthDate");
    } catch (error) {
      if (!isAppleSignInCanceled(error)) {
        console.warn(error);
        Alert.alert("Sign in unavailable", "Try signing in with Apple again.");
      }
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <Screen>
      <View style={styles.introCopy}>
        <Text style={styles.title}>
          COSMIC <Text style={styles.red}>Q</Text>
        </Text>
        <Text>one playlist, once a week, inspired by the stars</Text>
      </View>
      <View style={styles.introFooter}>
        {isAppleSignInAvailable ? (
          <View style={styles.introAuthBlock}>
            <AppleAuthentication.AppleAuthenticationButton
              buttonStyle={
                AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
              }
              buttonType={
                AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
              }
              cornerRadius={0}
              onPress={handleAppleSignIn}
              style={styles.appleSignInButton}
            />
          </View>
        ) : null}
        <BottomAction
          inline
          label="skip"
          onPress={() => navigation.navigate("BirthDate")}
        />
      </View>
    </Screen>
  );
}
