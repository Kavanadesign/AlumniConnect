import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../constants/theme';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import DirectoryScreen from '../screens/alumni/DirectoryScreen';

const Tab = createBottomTabNavigator();

// Temporary placeholder for upcoming MVP tabs (Phases 4–7).
function createComingSoonScreen(title, phaseLabel, iconName, description) {
  return function ComingSoonScreen() {
    return (
      <View style={styles.screen}>
        <View style={styles.cardCentered}>
          <View style={styles.iconCircle}>
            <Ionicons name={iconName} size={30} color={COLORS.primary} />
          </View>
          <View style={styles.phasePill}>
            <Text style={styles.phasePillText}>{phaseLabel}</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitleCentered}>{description}</Text>
        </View>
      </View>
    );
  };
}

const RequestsPlaceholder = createComingSoonScreen(
  'Mentorship Requests',
  'Coming in Phase 6',
  'paper-plane-outline',
  'Send mentorship requests and track Pending, Accepted, and Declined statuses.'
);

const AssistantPlaceholder = createComingSoonScreen(
  'AI Career Assistant',
  'Coming in Phase 7',
  'sparkles-outline',
  'Chat interface for career guidance and mentor discovery (clearly labeled Demo Mode).'
);

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTitleStyle: {
          color: COLORS.text,
          fontWeight: '700',
          fontSize: FONT_SIZE.lg,
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          paddingTop: 6,
          paddingBottom: 6,
          height: 62,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName = 'home-outline';
          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Directory') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'paper-plane' : 'paper-plane-outline';
          } else if (route.name === 'Assistant') {
            iconName = focused ? 'sparkles' : 'sparkles-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard', headerShown: false }}
      />
      <Tab.Screen
        name="Directory"
        component={DirectoryScreen}
        options={{ title: 'Alumni', headerShown: false }}
      />
      <Tab.Screen
  name="Requests"
  component={MyRequestsScreen}
  options={{ title: 'My Requests' }}
/>
      <Tab.Screen
        name="Assistant"
        component={AssistantPlaceholder}
        options={{ title: 'AI Chat' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  cardCentered: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...CARD_SHADOW,
  },
  phasePill: {
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.md,
  },
  phasePillText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitleCentered: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
import MyRequestsScreen from '../screens/mentorship/MyRequestsScreen';