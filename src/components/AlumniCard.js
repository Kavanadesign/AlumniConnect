import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../constants/theme';
import StatusBadge from './StatusBadge';

// Reusable card displaying a single alumni profile summary.
// Pass `onPress` to navigate directly to the Alumni Profile page (Phase 5).
export default function AlumniCard({
  alumni,
  onPress,
  compact = false,
  showChevron = true,
  style,
}) {
  const isClickable = typeof onPress === 'function';
  const maxSkills = compact ? 2 : 3;
  const visibleSkills = (alumni.skills || []).slice(0, maxSkills);

  return (
    <Pressable
      onPress={isClickable ? () => onPress(alumni) : undefined}
      disabled={!isClickable}
      accessibilityRole={isClickable ? 'button' : 'summary'}
      accessibilityLabel={`${alumni.fullName}, ${alumni.role} at ${alumni.company}`}
      style={({ pressed }) => [
        styles.card,
        pressed && isClickable && styles.pressed,
        style,
      ]}
    >
      {/* Header Row: Avatar + Name/Role + Availability */}
      <View style={styles.headerRow}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: alumni.avatarColor || COLORS.primary },
          ]}
        >
          <Text style={styles.avatarText}>{alumni.initials || 'AL'}</Text>
        </View>

        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {alumni.fullName}
            </Text>
            {isClickable && showChevron ? (
              <Ionicons
                name="chevron-forward"
                size={18}
                color={COLORS.textMuted}
              />
            ) : null}
          </View>
          <Text style={styles.role} numberOfLines={1}>
            {alumni.role}
          </Text>
          <Text style={styles.company} numberOfLines={1}>
            {alumni.company}
          </Text>
        </View>
      </View>

      {/* Meta Row: Department & Grad Year + Availability Badge */}
      <View style={styles.metaRow}>
        <View style={styles.metaTextWrap}>
          <Ionicons
            name="school-outline"
            size={14}
            color={COLORS.textMuted}
            style={styles.metaIcon}
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {alumni.department} · Class of {alumni.graduationYear}
          </Text>
        </View>
      </View>

      {/* Badges & Skills Footer */}
      <View style={styles.footerRow}>
        <StatusBadge
          label={alumni.availableForMentorship ? 'Open to Mentor' : 'Busy'}
          variant={alumni.availableForMentorship ? 'success' : 'neutral'}
        />

        <View style={styles.skillsRow}>
          {visibleSkills.map((skill) => (
            <View key={skill} style={styles.skillChip}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...CARD_SHADOW,
  },
  pressed: {
    opacity: 0.92,
    borderColor: COLORS.primary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: SPACING.xs,
  },
  role: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  company: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  metaTextWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaIcon: {
    marginRight: SPACING.xs + 2,
  },
  metaText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  skillChip: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  skillText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
