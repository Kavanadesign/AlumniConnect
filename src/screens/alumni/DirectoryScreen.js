import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AlumniCard from '../../components/AlumniCard';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import {
  CARD_SHADOW,
  COLORS,
  FONT_SIZE,
  RADIUS,
  SPACING,
} from '../../constants/theme';
import {
  filterAlumni,
  getAllAlumni,
  getAlumniFilterOptions,
} from '../../services/alumniService';

// Reusable filter chip with clear active visual state (filled color + checkmark).
function FilterChip({ label, selected, onPress, accent = 'primary' }) {
  const activeStyle =
    accent === 'secondary' ? styles.chipActiveSecondary : styles.chipActive;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && activeStyle,
        pressed && styles.chipPressed,
      ]}
    >
      {selected ? (
        <Ionicons
          name="checkmark"
          size={14}
          color={COLORS.textInverse}
          style={styles.chipCheckIcon}
        />
      ) : null}
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function DirectoryScreen({ route, navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 720;

  // Derived once from the single shared mockAlumni dataset via alumniService.
  const totalCount = useMemo(() => getAllAlumni().length, []);
  const filterOptions = useMemo(() => getAlumniFilterOptions(), []);

  // Search & filter state (all combined using AND logic)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Forward legacy `selectedAlumniId` links directly to the AlumniProfile stack screen.
  const incomingAlumniId = route?.params?.selectedAlumniId;
  useEffect(() => {
    if (!incomingAlumniId) return;
    navigation?.setParams?.({ selectedAlumniId: undefined });
    navigation.navigate('AlumniProfile', { alumniId: incomingAlumniId });
  }, [incomingAlumniId, navigation]);

  // Apply search + all active filters together via AND logic in alumniService.
  const filteredAlumni = useMemo(
    () =>
      filterAlumni({
        query: searchQuery,
        industry: selectedIndustry,
        department: selectedDepartment,
        graduationYear: selectedYear,
        onlyAvailable,
      }),
    [
      searchQuery,
      selectedIndustry,
      selectedDepartment,
      selectedYear,
      onlyAvailable,
    ]
  );

  // Count how many filters/search conditions are currently active.
  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (selectedIndustry ? 1 : 0) +
    (selectedDepartment ? 1 : 0) +
    (selectedYear !== null ? 1 : 0) +
    (onlyAvailable ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  function handleToggleIndustry(industry) {
    setSelectedIndustry((prev) => (prev === industry ? null : industry));
  }

  function handleToggleDepartment(department) {
    setSelectedDepartment((prev) => (prev === department ? null : department));
  }

  function handleToggleYear(year) {
    setSelectedYear((prev) => (prev === year ? null : year));
  }

  function handleClearAllFilters() {
    setSearchQuery('');
    setSelectedIndustry(null);
    setSelectedDepartment(null);
    setSelectedYear(null);
    setOnlyAvailable(false);
  }

  function handleOpenProfile(alumni) {
    navigation.navigate('AlumniProfile', { alumniId: alumni.id });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* 1. Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.title}>Alumni Directory</Text>
              <StatusBadge label="Fictional Demo Data" variant="info" />
            </View>
            <Text style={styles.subtitle}>
              Search by name, role, company, or skill. Combine multiple filters
              to narrow results — every active filter must match.
            </Text>
          </View>

          {/* 2. Search & Filter Panel */}
          <View style={styles.filterPanel}>
            {/* Live Search Input */}
            <View style={styles.searchWrapper}>
              <Ionicons
                name="search"
                size={18}
                color={COLORS.textMuted}
                style={styles.searchIcon}
              />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search name, role, company, or skill (e.g., Python, React)"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={() => setSearchQuery('')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={COLORS.textMuted}
                  />
                </Pressable>
              ) : null}
            </View>

            {/* Availability Toggle */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Mentorship Availability</Text>
              <View style={styles.chipWrapRow}>
                <FilterChip
                  label="Open to Mentorship Only"
                  selected={onlyAvailable}
                  onPress={() => setOnlyAvailable((prev) => !prev)}
                  accent="secondary"
                />
              </View>
            </View>

            {/* Industry Filter */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Industry</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipScrollRow}
              >
                <FilterChip
                  label="All Industries"
                  selected={selectedIndustry === null}
                  onPress={() => setSelectedIndustry(null)}
                />
                {filterOptions.industries.map((industry) => (
                  <FilterChip
                    key={industry}
                    label={industry}
                    selected={selectedIndustry === industry}
                    onPress={() => handleToggleIndustry(industry)}
                  />
                ))}
              </ScrollView>
            </View>

            {/* Department Filter */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Department</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipScrollRow}
              >
                <FilterChip
                  label="All Departments"
                  selected={selectedDepartment === null}
                  onPress={() => setSelectedDepartment(null)}
                />
                {filterOptions.departments.map((department) => (
                  <FilterChip
                    key={department}
                    label={department}
                    selected={selectedDepartment === department}
                    onPress={() => handleToggleDepartment(department)}
                  />
                ))}
              </ScrollView>
            </View>

            {/* Graduation Year Filter */}
            <View style={styles.filterGroupLast}>
              <Text style={styles.filterLabel}>Graduation Year</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipScrollRow}
              >
                <FilterChip
                  label="All Years"
                  selected={selectedYear === null}
                  onPress={() => setSelectedYear(null)}
                />
                {filterOptions.graduationYears.map((year) => (
                  <FilterChip
                    key={year}
                    label={`Class of ${year}`}
                    selected={selectedYear === year}
                    onPress={() => handleToggleYear(year)}
                  />
                ))}
              </ScrollView>
            </View>
          </View>

          {/* 3. Results Count & Clear All Bar */}
          <View style={styles.resultsBar}>
            <View style={styles.resultsCountWrap}>
              <Text style={styles.resultsText}>
                Showing <Text style={styles.bold}>{filteredAlumni.length}</Text>{' '}
                of <Text style={styles.bold}>{totalCount}</Text> demo alumni
              </Text>
              {hasActiveFilters ? (
                <StatusBadge
                  label={`${activeFilterCount} active`}
                  variant="secondary"
                />
              ) : null}
            </View>

            {hasActiveFilters ? (
              <Pressable
                onPress={handleClearAllFilters}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.clearBtn,
                  pressed && styles.chipPressed,
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={15}
                  color={COLORS.danger}
                />
                <Text style={styles.clearBtnText}>Clear All Filters</Text>
              </Pressable>
            ) : null}
          </View>

          {/* 4. Matching Alumni Grid or Empty State */}
          {filteredAlumni.length === 0 ? (
            <EmptyState
              iconName="people-outline"
              title="No matching demo alumni found"
              message="Try removing one of your active filters or searching with a broader keyword like Software, Python, or Design."
              actionLabel="Clear All Filters"
              onAction={handleClearAllFilters}
            />
          ) : (
            <View style={styles.grid}>
              {filteredAlumni.map((alumni) => (
                <View
                  key={alumni.id}
                  style={isTablet ? styles.gridItemHalf : styles.gridItemFull}
                >
                  <AlumniCard alumni={alumni} onPress={handleOpenProfile} />
                </View>
              ))}
            </View>
          )}

          {/* Demo Data Disclaimer */}
          <Text style={styles.footerNote}>
            All {totalCount} profiles displayed here are fictional demo entries.
            Tap any card to open the full Alumni Profile page.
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

  // Header
  header: {
    marginBottom: SPACING.lg,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.textSecondary,
    maxWidth: 720,
  },

  // Filter Panel
  filterPanel: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...CARD_SHADOW,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 46,
    marginBottom: SPACING.lg,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
    outlineStyle: 'none',
  },
  filterGroup: {
    marginBottom: SPACING.md,
  },
  filterGroupLast: {
    marginBottom: 0,
  },
  filterLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: SPACING.xs + 2,
  },
  chipWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chipScrollRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingRight: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  chipActiveSecondary: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipCheckIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.textInverse,
  },

  // Results Bar
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  resultsCountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  resultsText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.dangerLight,
  },
  clearBtnText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.danger,
  },

  // Responsive Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  gridItemHalf: {
    width: '49%',
    marginHorizontal: '0.5%',
    marginBottom: SPACING.md,
  },
  gridItemFull: {
    width: '100%',
    marginBottom: SPACING.md,
  },

  footerNote: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
