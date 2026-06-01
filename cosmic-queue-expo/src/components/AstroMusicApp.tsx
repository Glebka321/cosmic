import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View } from "react-native";
import { RootStackParamList } from "../navigation/types";
import { AstroMusicProvider, useAstroMusic } from "../state/AstroMusicContext";
import { COLORS } from "../theme";
import { BirthDateScreen } from "../screens/BirthDateScreen";
import { BirthPlaceScreen } from "../screens/BirthPlaceScreen";
import { BirthTimeScreen } from "../screens/BirthTimeScreen";
import { DayScreen } from "../screens/DayScreen";
import { IntroScreen } from "../screens/IntroScreen";
import { PermissionsScreen } from "../screens/PermissionsScreen";
import { PlaylistScreen } from "../screens/PlaylistScreen";
import { RecapScreen } from "../screens/RecapScreen";
import { WeekScreen } from "../screens/WeekScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AstroMusicApp() {
  return (
    <AstroMusicProvider>
      <AstroMusicNavigator />
    </AstroMusicProvider>
  );
}

function AstroMusicNavigator() {
  const { initialRouteName, isRestoring } = useAstroMusic();

  if (isRestoring) {
    return <View style={{ backgroundColor: COLORS.background, flex: 1 }} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          animation: "none",
          contentStyle: { backgroundColor: COLORS.background },
          gestureEnabled: false,
          headerShown: false
        }}
      >
        <Stack.Screen component={IntroScreen} name="Intro" />
        <Stack.Screen component={BirthDateScreen} name="BirthDate" />
        <Stack.Screen component={BirthTimeScreen} name="BirthTime" />
        <Stack.Screen component={BirthPlaceScreen} name="BirthPlace" />
        <Stack.Screen component={RecapScreen} name="Recap" />
        <Stack.Screen component={PermissionsScreen} name="Permissions" />
        <Stack.Screen component={WeekScreen} name="Week" />
        <Stack.Screen component={DayScreen} name="Day" />
        <Stack.Screen component={PlaylistScreen} name="Playlist" />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
