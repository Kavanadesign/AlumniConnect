
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAlumniById } from './alumniService';

const STORAGE_KEY = '@aluminiconnect/mentorship_requests_v1';

const MAX_SUBJECT_LENGTH = 80;
const MAX_PURPOSE_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 1000;

// Read all stored requests safely.
async function readAllRequests() {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);

    if (!storedData) return [];

    const parsedData = JSON.parse(storedData);

    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error('Could not read mentorship requests:', error);
    throw new Error('Unable to load mentorship requests.');
  }
}

// Save the complete request collection.
async function saveAllRequests(requests) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(requests)
    );
  } catch (error) {
    console.error('Could not save mentorship requests:', error);
    throw new Error('Unable to save mentorship requests.');
  }
}

// Get requests belonging to one student.
export async function getMentorshipRequests(studentId) {
  if (!studentId) return [];

  const allRequests = await readAllRequests();

  return allRequests
    .filter((request) => request.studentId === studentId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
}

// Get requests received by one alumnus.
export async function getIncomingMentorshipRequests(alumniId) {
  if (!alumniId) return [];

  const allRequests = await readAllRequests();

  return allRequests
    .filter((request) => request.alumniId === alumniId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
}

// Create a new mentorship request.
export async function createMentorshipRequest({
  studentId,
  alumniId,
  subject,
  purpose,
  message,
}) {
  if (!studentId) {
    throw new Error('Please sign in before sending a request.');
  }

  if (!alumniId) {
    throw new Error('The selected alumni profile is invalid.');
  }

  const alumnus = getAlumniById(alumniId);

  if (!alumnus) {
    throw new Error('This alumni profile could not be found.');
  }

  if (!alumnus.availableForMentorship) {
    throw new Error(
      'This alumnus is currently unavailable for mentorship.'
    );
  }

  const cleanSubject = String(subject || '').trim();
  const cleanPurpose = String(purpose || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanSubject || !cleanPurpose || !cleanMessage) {
    throw new Error('Please complete all required fields.');
  }

  if (cleanSubject.length > MAX_SUBJECT_LENGTH) {
    throw new Error('Subject must be 80 characters or fewer.');
  }

  if (cleanPurpose.length > MAX_PURPOSE_LENGTH) {
    throw new Error('Purpose must be 200 characters or fewer.');
  }

  if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
    throw new Error('Message must be 1000 characters or fewer.');
  }

  const allRequests = await readAllRequests();

  // Prevent duplicate pending or accepted requests.
  const existingActiveRequest = allRequests.find(
    (request) =>
      request.studentId === studentId &&
      request.alumniId === alumniId &&
      ['pending', 'accepted'].includes(request.status)
  );

  if (existingActiveRequest) {
    throw new Error(
      'You already have an active request with this alumnus.'
    );
  }

  const now = new Date().toISOString();

  const newRequest = {
    id: `request-${Date.now()}-${studentId}`,
    studentId,
    alumniId,
    subject: cleanSubject,
    purpose: cleanPurpose,
    message: cleanMessage,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await saveAllRequests([...allRequests, newRequest]);

  return newRequest;
}

// Allow the selected demo alumnus to accept or decline a request.
export async function updateMentorshipRequestStatus({
  alumniId,
  requestId,
  status,
}) {
  if (!alumniId || !requestId) {
    throw new Error('Invalid mentorship request.');
  }

  if (!['accepted', 'declined'].includes(status)) {
    throw new Error('Invalid response status.');
  }

  const allRequests = await readAllRequests();

  // Verify that this request belongs to the selected alumnus.
  const requestIndex = allRequests.findIndex(
    (request) =>
      request.id === requestId &&
      request.alumniId === alumniId
  );

  if (requestIndex === -1) {
    throw new Error('Mentorship request not found.');
  }

  if (allRequests[requestIndex].status !== 'pending') {
    throw new Error('Only pending requests can receive a response.');
  }

  const updatedRequest = {
    ...allRequests[requestIndex],
    status,
    updatedAt: new Date().toISOString(),
  };

  const updatedRequests = [...allRequests];
  updatedRequests[requestIndex] = updatedRequest;

  await saveAllRequests(updatedRequests);

  return updatedRequest;
}

