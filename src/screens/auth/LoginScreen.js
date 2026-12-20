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
import {
  getDemoCredentials,
  validateLoginInput,
} from '../../services/authService';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChangeEmail(text) {
    setEmail(text);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
    if (formError) setFormError('');
  }

  function handleChangePassword(text) {
    setPassword(text);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
    if (formError) setFormError('');
  }

  function handleFillDemoAccount() {
    const demo = getDemoCredentials();
    setEmail(demo.email);
    setPassword(demo.password);
    setFieldErrors({});
    setFormError('');
  }

  async function handleLogin() {
    const validation = validateLoginInput({ email, password });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setFormError('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');

    try {
      await login({ email, password });
      // No manual navigate() needed: AuthContext sets `user`, and AppNavigator
      // automatically swaps from AuthStack to MainTabs.
    } catch (error) {
      setFieldErrors(error.fieldErrors || {});
      setFormError(error.message || 'Could not log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const demoCreds = getDemoCredentials();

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
            {/* Brand Header */}
            <View style={styles.brandRow}>
              <View style={styles.logoCircle}>
                <Ionicons name="school" size={28} color={COLORS.textInverse} />
              </View>
              <View style={styles.brandTextWrap}>
                <Text style={styles.brandTitle}>AlumniConnect</Text>
                <Text style={styles.brandSubtitle}>
                  Student Mentorship & Career Network
                </Text>
              </View>
            </View>

            {/* Clear Local Demo Mode Banner */}
            <View style={styles.demoBanner}>
              <Ionicons
                name="information-circle"
                size={18}
                color={COLORS.info}
                style={styles.bannerIcon}
              />
              <Text style={styles.demoBannerText}>
                <Text style={styles.bold}>Local Demo Mode: </Text>
                Accounts are stored only on this device for testing. Please do
                not use a real password.
              </Text>
            </View>

            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>
              Sign in with your demo student account to connect with alumni.
            </Text>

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
              label="College Email"
              value={email}
              onChangeText={handleChangeEmail}
              placeholder="you@college.edu"
              iconName="mail-outline"
              error={fieldErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <FormField
              label="Demo Passphrase"
              value={password}
              onChangeText={handleChangePassword}
              placeholder="Enter your demo passphrase"
              iconName="lock-closed-outline"
              error={fieldErrors.password}
              secureTextEntry
              showPasswordToggle
              isPasswordVisible={showPassword}
              onTogglePassword={() => setShowPassword((prev) => !prev)}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />

            <PrimaryButton
              title="Log In"
              onPress={handleLogin}
              loading={submitting}
              style={styles.submitBtn}
            />

            {/* Quick Demo Account Helper */}
            <View style={styles.demoHelperBox}>
              <Text style={styles.demoHelperTitle}>Want to explore fast?</Text>
              <Text style={styles.demoHelperText}>
                Demo email: <Text style={styles.bold}>{demoCreds.email}</Text>
                {'\n'}
                Passphrase: <Text style={styles.bold}>{demoCreds.password}</Text>
              </Text>
              <PrimaryButton
                title="Fill Demo Student Account"
                variant="outline"
                onPress={handleFillDemoAccount}
                disabled={submitting}
                style={styles.demoBtn}
              />
            </View>

            {/* Link to Register */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to AlumniConnect? </Text>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                hitSlop={6}
              >
                <Text style={styles.footerLink}>Create an account</Text>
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
    maxWidth: 460,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  brandTextWrap: {
    flex: 1,
  },
  brandTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  brandSubtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.infoLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  demoBannerText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.primaryDark,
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
  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subheading: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  submitBtn: {
    marginTop: SPACING.xs,
  },
  demoHelperBox: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  demoHelperTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  demoHelperText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  demoBtn: {
    minHeight: 42,
    paddingVertical: SPACING.sm,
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
