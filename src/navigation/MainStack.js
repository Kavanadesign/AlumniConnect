
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';

import AlumniProfileScreen from '../screens/alumni/AlumniProfileScreen';
import MentorshipRequestScreen from '../screens/mentorship/MentorshipRequestScreen';
import IncomingRequestsScreen from '../screens/mentorship/IncomingRequestsScreen';

import MainTabs from './MainTabs';

const Stack = createNativeStackNavigator();

export default function MainStack() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTitleStyle: {
          color: COLORS.text,
          fontWeight: '700',
          fontSize: FONT_SIZE.lg,
        },
        headerTintColor: COLORS.primary,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AlumniProfile"
        component={AlumniProfileScreen}
        options={{
          title: 'Alumni Profile',
          headerBackTitle: 'Back',
        }}
      />

      <Stack.Screen
        name="MentorshipRequest"
        component={MentorshipRequestScreen}
        options={{
          title: 'Request Mentorship',
          headerBackTitle: 'Back',
        }}
      />

      <Stack.Screen
        name="IncomingRequests"
        component={IncomingRequestsScreen}
        options={{
          title: 'Demo Alumni Inbox',
          headerBackTitle: 'Back',
        }}
      />
    </Stack.Navigator>
  );
}



