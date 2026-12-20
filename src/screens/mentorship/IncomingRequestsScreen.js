
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { getAllAlumni } from '../../services/alumniService';
import { getStudentById } from '../../services/authService';

import {
  getIncomingMentorshipRequests,
  updateMentorshipRequestStatus,
} from '../../services/mentorshipService';

import { COLORS, SPACING } from '../../constants/theme';

export default function IncomingRequestsScreen() {
  const alumniList = getAllAlumni().filter(
    (alumnus) => alumnus.availableForMentorship
  );

  const [selectedAlumniId, setSelectedAlumniId] = useState(
    alumniList[0]?.id || null
  );

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const selectedAlumni = alumniList.find(
    (alumnus) => alumnus.id === selectedAlumniId
  );

  const loadRequests = useCallback(async () => {
    if (!selectedAlumniId) {
      setRequests([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getIncomingMentorshipRequests(
        selectedAlumniId
      );

      const requestsWithStudents = await Promise.all(
        data.map(async (request) => {
          const student = await getStudentById(request.studentId);

          return {
            ...request,
            student,
          };
        })
      );

      setRequests(requestsWithStudents);
    } catch (error) {
      setFeedback(error.message || 'Could not load requests.');
    } finally {
      setLoading(false);
    }
  }, [selectedAlumniId]);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  const handleResponse = async (requestId, status) => {
    if (processingId) return;

    try {
      setProcessingId(requestId);
      setFeedback('');

      await updateMentorshipRequestStatus({
        alumniId: selectedAlumniId,
        requestId,
        status,
      });

      await loadRequests();

      setFeedback(
        status === 'accepted'
          ? 'Mentorship request accepted successfully!'
          : 'Mentorship request declined.'
      );
    } catch (error) {
      setFeedback(error.message || 'Unable to update request.');
    } finally {
      setProcessingId(null);
    }
  };

  const renderRequest = ({ item }) => {
    const isPending = item.status === 'pending';
    const isProcessing = processingId === item.id;

    return (
      <View style={styles.requestCard}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="person-outline"
              size={22}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.requestTitle}>{item.subject}</Text>
            <Text style={styles.requestDate}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.status === 'accepted' && styles.acceptedBadge,
              item.status === 'declined' && styles.declinedBadge,
            ]}
          >
            <Text style={styles.statusText}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.studentInfo}>
          <Ionicons
            name="person-circle-outline"
            size={24}
            color={COLORS.primary}
          />

          <View style={styles.studentDetails}>
            <Text style={styles.label}>REQUESTED BY</Text>

            <Text style={styles.studentName}>
              {item.student?.fullName || 'Student profile unavailable'}
            </Text>

            {item.student && (
              <Text style={styles.studentMeta}>
                {item.student.department} · Class of {item.student.graduationYear}
              </Text>
            )}
          </View>
        </View>

        <Text style={styles.label}>Purpose</Text>
        <Text style={styles.bodyText}>{item.purpose}</Text>

        <Text style={styles.label}>Message</Text>
        <Text style={styles.bodyText}>{item.message}</Text>

        {isPending && (
          <View style={styles.actionRow}>
            <Pressable
              style={[
                styles.actionButton,
                styles.declineButton,
                !!processingId && styles.disabledButton,
              ]}
              disabled={!!processingId}
              onPress={() => handleResponse(item.id, 'declined')}
            >
              <Text style={styles.declineButtonText}>
                Decline
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionButton,
                styles.acceptButton,
                !!processingId && styles.disabledButton,
              ]}
              disabled={!!processingId}
              onPress={() => handleResponse(item.id, 'accepted')}
            >
              <Text style={styles.acceptButtonText}>
                Accept
              </Text>
            </Pressable>
          </View>
        )}

        {isProcessing && (
          <ActivityIndicator
            style={styles.processing}
            color={COLORS.primary}
          />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={loadRequests}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Demo Alumni Inbox</Text>

            <Text style={styles.subtitle}>
              View and respond to mentorship requests received
              by fictional alumni accounts.
            </Text>

            <View style={styles.notice}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.noticeText}>
                Local demo mode. These are simulated accounts.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Select an alumni account
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.alumniSelector}
            >
              {alumniList.map((alumnus) => (
                <Pressable
                  key={alumnus.id}
                  onPress={() => {
                    setSelectedAlumniId(alumnus.id);
                    setFeedback('');
                  }}
                  style={[
                    styles.alumniChip,
                    selectedAlumniId === alumnus.id &&
                      styles.selectedChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.alumniChipText,
                      selectedAlumniId === alumnus.id &&
                        styles.selectedChipText,
                    ]}
                  >
                    {alumnus.fullName}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {selectedAlumni && (
              <Text style={styles.selectedName}>
                Inbox for {selectedAlumni.fullName}
              </Text>
            )}

            {!!feedback && (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackText}>
                  {feedback}
                </Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>
              Incoming requests ({requests.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="mail-open-outline"
                size={42}
                color={COLORS.textSecondary}
              />
              <Text style={styles.emptyTitle}>
                No incoming requests
              </Text>
              <Text style={styles.emptySubtitle}>
                Requests sent to this alumnus will appear here.
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginBottom: SPACING.md,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 10,
    marginBottom: SPACING.lg,
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.primaryDark,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  alumniSelector: {
    gap: 8,
    paddingBottom: SPACING.md,
  },
  alumniChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  alumniChipText: {
    fontSize: 13,
    color: COLORS.text,
  },
  selectedChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectedChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectedName: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  feedbackBox: {
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    marginBottom: SPACING.md,
  },
  feedbackText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '600',
  },
  requestCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  requestTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  requestDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
  },
  acceptedBadge: {
    backgroundColor: '#DCFCE7',
  },
  declinedBadge: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 10,
    marginBottom: SPACING.md,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 3,
  },
  studentMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 5,
    marginTop: 8,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.text,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: SPACING.lg,
  },
  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  acceptButton: {
    backgroundColor: COLORS.primary,
  },
  declineButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  declineButtonText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.5,
  },
  processing: {
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
});



