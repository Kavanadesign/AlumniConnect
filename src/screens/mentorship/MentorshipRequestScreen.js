
import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import { createMentorshipRequest } from '../../services/mentorshipService';
import FormField from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import { COLORS, SPACING } from '../../constants/theme';

export default function MentorshipRequestScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();

  const { alumniId } = route.params || {};

  const [subject, setSubject] = useState('');
  const [purpose, setPurpose] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    try {
      setLoading(true);

      await createMentorshipRequest({
        studentId: user?.id,
        alumniId,
        subject,
        purpose,
        message,
      });

      Alert.alert(
        'Request sent',
        'Your mentorship request has been submitted.'
      );

      navigation.goBack();
    } catch (error) {
      Alert.alert('Unable to send request', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request Mentorship</Text>

      <Text style={styles.subtitle}>
        Introduce yourself and explain what guidance you are looking for.
      </Text>

      <FormField
        label="Subject"
        value={subject}
        onChangeText={setSubject}
        placeholder="e.g. Career guidance"
      />

      <FormField
        label="Purpose"
        value={purpose}
        onChangeText={setPurpose}
        placeholder="What would you like help with?"
      />

      <FormField
        label="Message"
        value={message}
        onChangeText={setMessage}
        placeholder="Write a short introduction and message..."
      />

      <PrimaryButton
        title="Send Request"
        onPress={handleSubmit}
        loading={loading}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  subtitle: {
    marginBottom: SPACING.lg,
    color: COLORS.textSecondary,
  },
});

