
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AlumniCard from '../../components/AlumniCard';
import EmptyState from '../../components/EmptyState';
import PrimaryButton from '../../components/PrimaryButton';
import StatusBadge from '../../components/StatusBadge';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../../constants/theme';
import { getAllAlumni, getAlumniById } from '../../services/alumniService';

function getSafeInitials(alumni) {
  if (alumni?.initials) return alumni.initials;

  const parts = String(alumni?.fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return 'AL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AlumniProfileScreen({ route, navigation }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const alumniId = route?.params?.alumniId;

  const alumni = useMemo(
    () => (alumniId ? getAlumniById(alumniId) : null),
    [alumniId]
  );

  // Get up to 2 related alumni from the same industry or department.
  const relatedAlumni = useMemo(() => {
    if (!alumni) return [];

    const all = getAllAlumni().filter((item) => item.id !== alumni.id);

    const sameIndustry = all.filter(
      (item) => alumni.industry && item.industry === alumni.industry
    );

    const sameDepartment = all.filter(
      (item) =>
        alumni.department &&
        item.department === alumni.department &&
        !sameIndustry.some((matched) => matched.id === item.id)
    );

    return [...sameIndustry, ...sameDepartment].slice(0, 2);
  }, [alumni]);

  if (!alumni) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.emptyWrapper}>
          <EmptyState
            iconName="person-remove-outline"
            title="Alumni profile not found"
            message="This fictional demo profile could not be loaded. It may be missing or have an invalid ID."
            actionLabel="Go Back"
            onAction={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const skills = Array.isArray(alumni.skills) ? alumni.skills : [];

  const mentorshipTopics = Array.isArray(alumni.mentorshipTopics)
    ? alumni.mentorshipTopics
    : [];

  const isAvailable = Boolean(alumni.availableForMentorship);

  const snapshotItems = [
    {
      label: 'Industry',
      value: alumni.industry,
      icon: 'briefcase-outline',
    },
    {
      label: 'Department',
      value: alumni.department,
      icon: 'school-outline',
    },
    {
      label: 'Graduation Year',
      value: alumni.graduationYear
        ? `Class of ${alumni.graduationYear}`
        : null,
      icon: 'calendar-outline',
    },
    {
      label: 'Location',
      value: alumni.location,
      icon: 'location-outline',
    },
  ].filter((item) => Boolean(item.value));

  // Open the mentorship form and pass the selected alumnus's ID.
  function handleRequestMentorship() {
    if (!isAvailable) return;

    navigation.navigate('MentorshipRequest', {
      alumniId: alumni.id,
    });
  }

  function handleAskAiAboutPath() {
    const roleLabel = alumni.role || 'professional';
    const industryPart = alumni.industry ? ` in ${alumni.industry}` : '';

    const suggestedPrompt = `I am interested in becoming a ${roleLabel}${industryPart}. What skills should I focus on, and which mentors should I explore?`;

    navigation.navigate('MainTabs', {
      screen: 'Assistant',
      params: { suggestedPrompt },
    });
  }

  function handleOpenRelatedProfile(related) {
    navigation.push('AlumniProfile', {
      alumniId: related.id,
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Hero Profile Header */}
          <View style={styles.heroCard}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor:
                    alumni.avatarColor || COLORS.primary,
                },
              ]}
            >
              <Text style={styles.avatarText}>
                {getSafeInitials(alumni)}
              </Text>
            </View>

            <View style={styles.heroInfo}>
              <View style={styles.badgeRow}>
                <StatusBadge
                  label={isAvailable ? 'Open to Mentor' : 'Currently Busy'}
                  variant={isAvailable ? 'success' : 'neutral'}
                />

                <StatusBadge
                  label="Fictional Demo Profile"
                  variant="info"
                />
              </View>

              <Text style={styles.name}>
                {alumni.fullName || 'Demo Alumni'}
              </Text>

              {alumni.role || alumni.company ? (
                <Text style={styles.roleLine}>
                  {alumni.role || ''}
                  {alumni.role && alumni.company ? ' at ' : ''}
                  {alumni.company || ''}
                </Text>
              ) : null}

              {alumni.department ||
              alumni.graduationYear ||
              alumni.location ? (
                <View style={styles.metaRow}>
                  {alumni.department || alumni.graduationYear ? (
                    <Text style={styles.metaItem}>
                      {[
                        alumni.department,
                        alumni.graduationYear
                          ? `Class of ${alumni.graduationYear}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  ) : null}

                  {alumni.location ? (
                    <View style={styles.locationWrap}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={COLORS.textMuted}
                        style={styles.locationIcon}
                      />
                      <Text style={styles.metaItem}>
                        {alumni.location}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          </View>

          {/* Responsive Body */}
          <View
            style={[
              styles.bodyLayout,
              isWide && styles.bodyLayoutWide,
            ]}
          >
            {/* Main Column */}
            <View
              style={[
                styles.mainCol,
                isWide && styles.mainColWide,
              ]}
            >
              {alumni.bio ? (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>About</Text>
                  <Text style={styles.bioText}>{alumni.bio}</Text>
                </View>
              ) : null}

              {skills.length > 0 ? (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Core Skills</Text>

                  <View style={styles.chipWrap}>
                    {skills.map((skill) => (
                      <View key={skill} style={styles.skillChip}>
                        <Text style={styles.skillText}>{skill}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {mentorshipTopics.length > 0 ? (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>
                    Mentorship Topics
                  </Text>

                  <View style={styles.chipWrap}>
                    {mentorshipTopics.map((topic) => (
                      <View key={topic} style={styles.topicChip}>
                        <Ionicons
                          name="chatbubble-ellipses-outline"
                          size={14}
                          color={COLORS.secondary}
                          style={styles.topicIcon}
                        />

                        <Text style={styles.topicText}>{topic}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {snapshotItems.length > 0 ? (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>
                    Career Snapshot
                  </Text>

                  <View style={styles.snapshotGrid}>
                    {snapshotItems.map((item) => (
                      <View
                        key={item.label}
                        style={styles.snapshotItem}
                      >
                        <View style={styles.snapshotIconWrap}>
                          <Ionicons
                            name={item.icon}
                            size={16}
                            color={COLORS.primary}
                          />
                        </View>

                        <View style={styles.snapshotTextWrap}>
                          <Text style={styles.snapshotLabel}>
                            {item.label}
                          </Text>

                          <Text style={styles.snapshotValue}>
                            {item.value}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>

            {/* Action Column */}
            <View
              style={[
                styles.sideCol,
                isWide && styles.sideColWide,
              ]}
            >
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                  Connect & Explore
                </Text>

                <Text style={styles.actionDesc}>
                  {isAvailable
                    ? 'This demo mentor is marked open to mentorship conversations.'
                    : 'This demo mentor is currently marked busy and not accepting new requests.'}
                </Text>

                <PrimaryButton
                  title={
                    isAvailable
                      ? 'Request Mentorship'
                      : 'Mentorship Currently Closed'
                  }
                  disabled={!isAvailable}
                  onPress={handleRequestMentorship}
                  style={styles.actionButton}
                />

                <PrimaryButton
                  title="Ask AI About This Path"
                  variant="outline"
                  onPress={handleAskAiAboutPath}
                  style={styles.aiButton}
                />

                <Text style={styles.aiHint}>
                  Opens the AI Chat tab with a suggested career question
                  ready for Phase 7.
                </Text>
              </View>
            </View>
          </View>

          {/* Related Alumni */}
          {relatedAlumni.length > 0 ? (
            <View style={styles.relatedSection}>
              <View style={styles.relatedHeader}>
                <Text style={styles.relatedTitle}>
                  Related Demo Alumni
                </Text>

                <StatusBadge
                  label="Fictional Demo"
                  variant="info"
                />
              </View>

              <View style={styles.relatedGrid}>
                {relatedAlumni.map((item) => (
                  <View
                    key={item.id}
                    style={
                      isWide
                        ? styles.relatedItemHalf
                        : styles.relatedItemFull
                    }
                  >
                    <AlumniCard
                      alumni={item}
                      compact
                      onPress={handleOpenRelatedProfile}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <Text style={styles.footerNote}>
            Fictional demo profile from mockAlumni.js — no real contact
            details or live messaging are stored here.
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
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 1040,
  },

  // Hero Card
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    ...CARD_SHADOW,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
  },
  heroInfo: {
    flex: 1,
    minWidth: 220,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  roleLine: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  locationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    marginRight: 3,
  },
  metaItem: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
  },

  // Responsive Body
  bodyLayout: {
    flexDirection: 'column',
    gap: SPACING.lg,
  },
  bodyLayoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mainCol: {
    gap: SPACING.lg,
  },
  mainColWide: {
    flex: 2,
  },
  sideCol: {
    gap: SPACING.lg,
  },
  sideColWide: {
    flex: 1,
    minWidth: 290,
  },

  // Cards
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...CARD_SHADOW,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  bioText: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  skillChip: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  skillText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryLight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  topicIcon: {
    marginRight: 5,
  },
  topicText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.secondary,
  },

  // Career Snapshot
  snapshotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  snapshotItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 190,
    flex: 1,
  },
  snapshotIconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  snapshotTextWrap: {
    flex: 1,
  },
  snapshotLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  snapshotValue: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.text,
  },

  // Action Card
  actionDesc: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  actionButton: {
    width: '100%',
  },
  aiButton: {
    width: '100%',
    marginTop: SPACING.md,
  },
  aiHint: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    lineHeight: 17,
    marginTop: SPACING.xs + 2,
  },

  // Related Alumni
  relatedSection: {
    marginTop: SPACING.xl,
  },
  relatedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  relatedTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  relatedItemHalf: {
    width: '49%',
    marginHorizontal: '0.5%',
    marginBottom: SPACING.md,
  },
  relatedItemFull: {
    width: '100%',
    marginBottom: SPACING.md,
  },

  footerNote: {
    marginTop: SPACING.lg,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
