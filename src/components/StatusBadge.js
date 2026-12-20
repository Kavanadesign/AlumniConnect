import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZE, RADIUS, SPACING } from '../constants/theme';

const BADGE_STYLES = {
  info: {
    container: { backgroundColor: COLORS.infoLight },
    text: { color: COLORS.primaryDark },
  },
  success: {
    container: { backgroundColor: COLORS.successLight },
    text: { color: COLORS.success },
  },
  warning: {
    container: { backgroundColor: COLORS.warningLight },
    text: { color: COLORS.warning },
  },
  danger: {
    container: { backgroundColor: COLORS.dangerLight },
    text: { color: COLORS.danger },
  },
  secondary: {
    container: { backgroundColor: COLORS.secondaryLight },
    text: { color: COLORS.secondary },
  },
  neutral: {
    container: { backgroundColor: COLORS.surfaceMuted },
    text: { color: COLORS.textSecondary },
  },
};

// Reusable pill badge used for Demo Mode tags, mentor availability,
// mentorship request statuses (Pending/Accepted/Declined), and AI mode indicators.
export default function StatusBadge({ label, variant = 'info', style }) {
  const theme = BADGE_STYLES[variant] || BADGE_STYLES.info;

  return (
    <View style={[styles.badge, theme.container, style]}>
      <Text style={[styles.text, theme.text]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  text: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
});
