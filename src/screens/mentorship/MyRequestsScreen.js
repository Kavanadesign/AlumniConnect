
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { getMentorshipRequests } from '../../services/mentorshipService';
import { getAlumniById } from '../../services/alumniService';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function MyRequestsScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      setError('');

      const studentId = user?.id;

      if (!studentId) {
        setRequests([]);
        return;
      }

      const data = await getMentorshipRequests(studentId);
      setRequests(data);
    } catch (err) {
      setError(err.message || 'Could not load your requests.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  async function handleRefresh() {
    setRefreshing(true);
    await loadRequests();
  }

  function renderRequest({ item }) {
    const alumnus = getAlumniById(item.alumniId);

    const statusColors = {
      pending: COLORS.warning || '#D97706',
      accepted: COLORS.success || '#15803D',
      declined: COLORS.danger || '#DC2626',
    };

    const statusColor =
      statusColors[item.status] || COLORS.textSecondary;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.subject}>{item.subject}</Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}18` },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status?.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.alumniName}>
          {alumnus?.fullName || 'Alumni profile unavailable'}
        </Text>

        <Text style={styles.purpose}>{item.purpose}</Text>

        <Text style={styles.date}>
          Submitted: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.helperText}>Loading your requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Requests</Text>

      <Text style={styles.subtitle}>
        Track the mentorship requests you've sent to alumni.
      </Text>

      <Pressable
        style={styles.demoButton}
        onPress={() => navigation.navigate('IncomingRequests')}
      >
        <View style={styles.demoIcon}>
          <Ionicons
            name="mail-unread-outline"
            size={22}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.demoTextContainer}>
          <Text style={styles.demoButtonTitle}>
            Open Demo Alumni Inbox
          </Text>
          <Text style={styles.demoButtonSubtitle}>
            View and respond to incoming requests
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={COLORS.primary}
        />
      </Pressable>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequest}
          contentContainerStyle={
            requests.length === 0 ? styles.emptyContainer : styles.list
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No requests yet</Text>
              <Text style={styles.helperText}>
                Your mentorship requests will appear here once you send one.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  demoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoTextContainer: {
    flex: 1,
  },
  demoButtonTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  demoButtonSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  list: {
    paddingBottom: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  subject: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusBadge: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  alumniName: {
    marginTop: SPACING.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  purpose: {
    marginTop: SPACING.sm,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  date: {
    marginTop: SPACING.md,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  helperText: {
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  error: {
    color: COLORS.danger || '#DC2626',
    marginTop: SPACING.md,
  },
});

