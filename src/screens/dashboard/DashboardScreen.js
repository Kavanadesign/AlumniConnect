import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AlumniCard from '../../components/AlumniCard';
import PrimaryButton from '../../components/PrimaryButton';
import StatusBadge from '../../components/StatusBadge';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import {
  getAlumniStats,
  getFeaturedAlumni,
} from '../../services/alumniService';

function getFirstName(fullName) {
  const cleaned = String(fullName || '').trim();
  if (!cleaned) return 'Student';
  return cleaned.split(/\s+/)[0];
}

function getInitials(fullName) {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardScreen({ navigation }) {
  const { user, logout, isDemoData } = useAuth();
  const { width } = useWindowDimensions();

  // Responsive layout breakpoints for Web desktop vs tablet vs mobile phone
  const isWide = width >= 900;
  const isTablet = width >= 640;

  const stats = useMemo(() => getAlumniStats(), []);
  const featuredAlumni = useMemo(() => getFeaturedAlumni(4), []);

  const firstName = getFirstName(user?.fullName);
  const studentInitials = getInitials(user?.fullName);

  const summaryItems = [
    {
      id: 'alumni',
      label: 'Demo Alumni',
      value: String(stats.totalAlumni),
      caption: 'Fictional profiles',
      icon: 'people-outline',
      iconBg: COLORS.primaryLight,
      iconColor: COLORS.primary,
    },
    {
      id: 'mentors',
      label: 'Open to Mentor',
      value: String(stats.availableMentors),
      caption: 'Marked available (demo)',
      icon: 'heart-outline',
      iconBg: COLORS.successLight,
      iconColor: COLORS.success,
    },
    {
      id: 'industries',
      label: 'Industries',
      value: String(stats.industryCount),
      caption: 'Career domains (demo)',
      icon: 'briefcase-outline',
      iconBg: COLORS.secondaryLight,
      iconColor: COLORS.secondary,
    },
    {
      id: 'requests',
      label: 'Your Requests',
      value: '0',
      caption: 'Live tracking in Phase 6',
      icon: 'paper-plane-outline',
      iconBg: COLORS.warningLight,
      iconColor: COLORS.warning,
    },
  ];

  const quickActions = [
    {
      id: 'directory',
      title: 'Browse Alumni',
      description: 'Explore fictional mentor profiles by field and skills.',
      icon: 'search-outline',
      iconBg: COLORS.primaryLight,
      iconColor: COLORS.primary,
      targetTab: 'Directory',
    },
    {
      id: 'requests',
      title: 'Mentorship Requests',
      description: 'Track outgoing requests (interactive in Phase 6).',
      icon: 'paper-plane-outline',
      iconBg: COLORS.secondaryLight,
      iconColor: COLORS.secondary,
      targetTab: 'Requests',
    },
    {
      id: 'assistant',
      title: 'AI Career Assistant',
      description: 'Get career tips & mentor ideas in Demo Mode (Phase 7).',
      icon: 'sparkles-outline',
      iconBg: COLORS.warningLight,
      iconColor: COLORS.warning,
      targetTab: 'Assistant',
    },
  ];

  function handleSelectAlumni(alumni) {
    navigation.navigate('AlumniProfile', { alumniId: alumni.id });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* 1. Personalized Welcome Hero */}
          <View style={styles.heroCard}>
            <View
              style={[
                styles.heroTopRow,
                !isTablet && styles.heroTopRowStacked,
              ]}
            >
              <View style={styles.heroIdentity}>
                <View style={styles.studentAvatar}>
                  <Text style={styles.studentAvatarText}>{studentInitials}</Text>
                </View>

                <View style={styles.heroTextWrap}>
                  <View style={styles.heroBadgeRow}>
                    <StatusBadge
                      label={isDemoData ? 'Local Demo Mode' : 'Live Account'}
                      variant="neutral"
                      style={styles.heroPill}
                    />
                  </View>
                  <Text style={styles.heroGreeting}>Hello, {firstName}</Text>
                  <Text style={styles.heroMeta}>
                    {user?.department || 'Student'} · Class of{' '}
                    {user?.graduationYear || '2027'}
                  </Text>
                  <Text style={styles.heroEmail} numberOfLines={1}>
                    {user?.email}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={logout}
                accessibilityRole="button"
                accessibilityLabel="Log out"
                style={({ pressed }) => [
                  styles.logoutButton,
                  pressed && styles.logoutButtonPressed,
                ]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={18}
                  color={COLORS.textInverse}
                />
                <Text style={styles.logoutText}>Log Out</Text>
              </Pressable>
            </View>

            <Text style={styles.heroSubtitle}>
              Ready to plan your next career step? Explore sample mentors,
              prepare questions, and get ready to send mentorship requests.
            </Text>
          </View>

          {/* 2. Quick-Access Navigation */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick Access</Text>
            </View>

            <View
              style={[
                styles.quickGrid,
                isTablet ? styles.rowGrid : styles.columnGrid,
              ]}
            >
              {quickActions.map((action) => (
                <Pressable
                  key={action.id}
                  onPress={() => navigation.navigate(action.targetTab)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.quickCard,
                    isTablet && styles.quickCardWide,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.quickCardHeader}>
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: action.iconBg },
                      ]}
                    >
                      <Ionicons
                        name={action.icon}
                        size={20}
                        color={action.iconColor}
                      />
                    </View>
                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color={COLORS.textMuted}
                    />
                  </View>
                  <Text style={styles.quickTitle}>{action.title}</Text>
                  <Text style={styles.quickDesc}>{action.description}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* 3. Networking Activity Summary (Explicitly Labeled Demo Data) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.sectionTitle}>Networking Summary</Text>
                <StatusBadge label="Demo Data" variant="warning" />
              </View>
            </View>
            <Text style={styles.sectionSubtitle}>
              Counts below reflect fictional sample profiles stored locally — no
              real alumni connections or mentorship requests exist yet.
            </Text>

            <View style={styles.statsGrid}>
              {summaryItems.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.statCard,
                    isWide ? styles.statCardQuarter : styles.statCardHalf,
                  ]}
                >
                  <View
                    style={[
                      styles.statIconWrap,
                      { backgroundColor: item.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={item.iconColor}
                    />
                  </View>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statCaption}>{item.caption}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 4. Featured Alumni (Fictional Demo Profiles) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.sectionTitle}>Featured Alumni</Text>
                <StatusBadge label="Fictional Demo" variant="info" />
              </View>

              <Pressable
                onPress={() => navigation.navigate('Directory')}
                hitSlop={8}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAllText}>Browse All</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>
            <Text style={styles.sectionSubtitle}>
              Tap any card to view their full demo profile and career snapshot.
            </Text>

            <View style={styles.alumniGrid}>
              {featuredAlumni.map((alumni) => (
                <View
                  key={alumni.id}
                  style={isTablet ? styles.alumniItemHalf : styles.alumniItemFull}
                >
                  <AlumniCard
                    alumni={alumni}
                    compact
                    onPress={handleSelectAlumni}
                  />
                </View>
              ))}
            </View>
          </View>

          {/* 5. AI Assistant Spotlight Banner */}
          <View style={styles.aiBanner}>
            <View
              style={[
                styles.aiBannerRow,
                !isTablet && styles.aiBannerRowStacked,
              ]}
            >
              <View style={styles.aiTextWrap}>
                <View style={styles.aiBadgeRow}>
                  <Ionicons
                    name="sparkles"
                    size={16}
                    color={COLORS.secondaryLight}
                  />
                  <Text style={styles.aiBadgeLabel}>
                    AI ASSISTANT · DEMO MODE COMING IN PHASE 7
                  </Text>
                </View>
                <Text style={styles.aiTitle}>
                  Not sure which mentor or career path fits you?
                </Text>
                <Text style={styles.aiSubtitle}>
                  Preview the AI Career Assistant tab where you will ask
                  career questions and discover matching demo mentors — with
                  zero exposed API keys.
                </Text>
              </View>

              <PrimaryButton
                title="Open AI Chat"
                variant="secondary"
                onPress={() => navigation.navigate('Assistant')}
                style={[styles.aiButton, !isTablet && styles.aiButtonFull]}
              />
            </View>
          </View>

          {/* Transparent Demo Footer */}
          <Text style={styles.footerNote}>
            AlumniConnect Local Demo MVP · All alumni profiles and networking
            metrics shown here are fictional demo data created for testing.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 1120,
  },

  // Hero Card
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
    ...CARD_SHADOW,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  heroTopRowStacked: {
    flexDirection: 'column',
  },
  heroIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  studentAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  studentAvatarText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
  heroTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs + 2,
  },
  heroPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  heroGreeting: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.textInverse,
  },
  heroMeta: {
    fontSize: FONT_SIZE.sm,
    color: 'rgba(255, 255, 255, 0.92)',
    fontWeight: '600',
    marginTop: 2,
  },
  heroEmail: {
    fontSize: FONT_SIZE.xs,
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoutButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  logoutText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  heroSubtitle: {
    marginTop: SPACING.lg,
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: 'rgba(255, 255, 255, 0.9)',
    maxWidth: 720,
  },

  // Sections
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Quick Access
  quickGrid: {
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  rowGrid: {
    flexDirection: 'row',
  },
  columnGrid: {
    flexDirection: 'column',
  },
  quickCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...CARD_SHADOW,
  },
  quickCardWide: {
    flex: 1,
  },
  cardPressed: {
    opacity: 0.92,
    borderColor: COLORS.primary,
  },
  quickCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  quickDesc: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  statCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...CARD_SHADOW,
  },
  statCardQuarter: {
    width: '24%',
    marginHorizontal: '0.5%',
    marginBottom: SPACING.sm,
  },
  statCardHalf: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: SPACING.sm,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Featured Alumni Grid
  alumniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  alumniItemHalf: {
    width: '49%',
    marginHorizontal: '0.5%',
    marginBottom: SPACING.md,
  },
  alumniItemFull: {
    width: '100%',
    marginBottom: SPACING.md,
  },

  // AI Banner
  aiBanner: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    ...CARD_SHADOW,
  },
  aiBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.lg,
  },
  aiBannerRowStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  aiTextWrap: {
    flex: 1,
  },
  aiBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  aiBadgeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: COLORS.secondaryLight,
  },
  aiTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textInverse,
  },
  aiSubtitle: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: SPACING.xs,
  },
  aiButton: {
    minWidth: 160,
  },
  aiButtonFull: {
    width: '100%',
  },

  footerNote: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
