import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormField from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { validateRegistrationInput } from '../../services/authService';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    department: '',
    graduationYear: '2027',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  }

  async function handleRegister() {
    const validation = validateRegistrationInput(form);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setFormError('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');

    try {
      await register(form);
      // AuthContext updates `user`, which automatically switches to MainTabs.
    } catch (error) {
      setFieldErrors(error.fieldErrors || {});
      setFormError(error.message || 'Could not create your demo account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {/* Top Back Link */}
            <Pressable
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              hitSlop={8}
            >
              <Ionicons name="arrow-back" size={18} color={COLORS.primary} />
              <Text style={styles.backText}>Back to login</Text>
            </Pressable>

            <Text style={styles.heading}>Create student account</Text>
            <Text style={styles.subheading}>
              Join AlumniConnect to discover mentors and get career guidance.
            </Text>

            {/* Clear Demo Warning */}
            <View style={styles.demoBanner}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={COLORS.secondary}
                style={styles.bannerIcon}
              />
              <Text style={styles.demoBannerText}>
                <Text style={styles.bold}>Local Demo Mode: </Text>
                Use a sample passphrase (min. 6 characters). Never enter a real
                banking or email password.
              </Text>
            </View>

            {formError ? (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle"
                  size={18}
                  color={COLORS.danger}
                  style={styles.bannerIcon}
                />
                <Text style={styles.errorBannerText}>{formError}</Text>
              </View>
            ) : null}

            <FormField
              label="Full Name"
              value={form.fullName}
              onChangeText={(text) => updateField('fullName', text)}
              placeholder="e.g., Priya Nair"
              iconName="person-outline"
              error={fieldErrors.fullName}
              autoCapitalize="words"
            />

            <FormField
              label="College Email"
              value={form.email}
              onChangeText={(text) => updateField('email', text)}
              placeholder="priya@college.edu"
              iconName="mail-outline"
              error={fieldErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <View style={styles.twoColRow}>
              <View style={styles.colLarge}>
                <FormField
                  label="Department / Major"
                  value={form.department}
                  onChangeText={(text) => updateField('department', text)}
                  placeholder="e.g., Computer Science"
                  iconName="book-outline"
                  error={fieldErrors.department}
                  autoCapitalize="words"
                />
              </View>
              <View style={styles.colSmall}>
                <FormField
                  label="Grad Year"
                  value={form.graduationYear}
                  onChangeText={(text) => updateField('graduationYear', text)}
                  placeholder="2027"
                  iconName="calendar-outline"
                  error={fieldErrors.graduationYear}
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>
            </View>

            <FormField
              label="Demo Passphrase"
              value={form.password}
              onChangeText={(text) => updateField('password', text)}
              placeholder="At least 6 characters"
              iconName="lock-closed-outline"
              error={fieldErrors.password}
              secureTextEntry
              showPasswordToggle
              isPasswordVisible={showPassword}
              onTogglePassword={() => setShowPassword((prev) => !prev)}
              autoCapitalize="none"
            />

            <FormField
              label="Confirm Demo Passphrase"
              value={form.confirmPassword}
              onChangeText={(text) => updateField('confirmPassword', text)}
              placeholder="Re-enter your passphrase"
              iconName="checkmark-circle-outline"
              error={fieldErrors.confirmPassword}
              secureTextEntry
              showPasswordToggle
              isPasswordVisible={showPassword}
              onTogglePassword={() => setShowPassword((prev) => !prev)}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />

            <PrimaryButton
              title="Create Demo Account"
              onPress={handleRegister}
              loading={submitting}
              style={styles.submitBtn}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable onPress={() => navigation.navigate('Login')} hitSlop={6}>
                <Text style={styles.footerLink}>Log in</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  backText: {
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subheading: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.secondaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  demoBannerText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.secondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.danger,
  },
  bannerIcon: {
    marginRight: SPACING.sm,
    marginTop: 1,
  },
  bold: {
    fontWeight: '700',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    flexWrap: 'wrap',
  },
  colLarge: {
    flex: 2,
    minWidth: 190,
  },
  colSmall: {
    flex: 1,
    minWidth: 110,
  },
  submitBtn: {
    marginTop: SPACING.xs,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    flexWrap: 'wrap',
  },
  footerText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
