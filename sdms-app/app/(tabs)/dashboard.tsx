// app/(tabs)/dashboard.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchChildDashboard, fetchChildren } from "../../api";

type Child = {
  id: number;
  name: string;
  age: number;
  parentId: number;
};

type ChildTrip = {
  id: number;
  childId: number;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  distance: string;
  averageSpeed: string;
  maxSpeed: string;
  route: string;
  safetyScore: number;
  events: {
    hardBraking: number;
    rapidAcceleration: number;
    speeding: number;
    phoneUsage: number;
  };
};

export default function DashboardScreen() {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [trips, setTrips] = useState<ChildTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const parentId = 1; // TODO: Get from auth context

  useEffect(() => {
    loadChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      loadChildTrips(selectedChild.id);
    }
  }, [selectedChild]);

  async function loadChildren() {
    try {
      setError(null);
      const data = await fetchChildren(parentId);
      setChildren(data);
      if (data.length > 0 && !selectedChild) {
        setSelectedChild(data[0]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load children");
    } finally {
      setLoading(false);
    }
  }

  async function loadChildTrips(childId: number) {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchChildDashboard(childId);
      setTrips(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load trips");
    } finally {
      setLoading(false);
    }
  }

  function calculateStats(trips: ChildTrip[]) {
    if (trips.length === 0) {
      return null;
    }

    const totalTrips = trips.length;
    const totalDistance = trips.reduce(
      (sum, trip) => sum + parseFloat(trip.distance.replace(" km", "")),
      0
    );
    const averageScore = Math.round(
      trips.reduce((sum, trip) => sum + trip.safetyScore, 0) / totalTrips
    );
    const totalEvents = trips.reduce(
      (acc, trip) => ({
        hardBraking: acc.hardBraking + trip.events.hardBraking,
        rapidAcceleration:
          acc.rapidAcceleration + trip.events.rapidAcceleration,
        speeding: acc.speeding + trip.events.speeding,
        phoneUsage: acc.phoneUsage + trip.events.phoneUsage,
      }),
      { hardBraking: 0, rapidAcceleration: 0, speeding: 0, phoneUsage: 0 }
    );

    return {
      totalTrips,
      totalDistance: totalDistance.toFixed(1),
      averageScore,
      totalEvents,
    };
  }

  function getScoreColor(score: number): string {
    if (score >= 90) return "#10B981";
    if (score >= 75) return "#F59E0B";
    return "#EF4444";
  }

  function renderTrip({ item }: { item: ChildTrip }) {
    const scoreColor = getScoreColor(item.safetyScore);
    return (
      <View style={styles.tripCard}>
        <View style={styles.tripHeader}>
          <View>
            <Text style={styles.tripDate}>{item.date}</Text>
            <Text style={styles.tripRoute}>{item.route}</Text>
          </View>
          <View style={[styles.scoreBadge, { backgroundColor: scoreColor }]}>
            <Text style={styles.scoreText}>{item.safetyScore}</Text>
          </View>
        </View>
        <View style={styles.tripInfo}>
          <View style={styles.tripInfoRow}>
            <Text style={styles.tripInfoLabel}>Time</Text>
            <Text style={styles.tripInfoValue}>
              {item.startTime} - {item.endTime}
            </Text>
          </View>
          <View style={styles.tripInfoRow}>
            <Text style={styles.tripInfoLabel}>Duration</Text>
            <Text style={styles.tripInfoValue}>{item.duration}</Text>
          </View>
          <View style={styles.tripInfoRow}>
            <Text style={styles.tripInfoLabel}>Distance</Text>
            <Text style={styles.tripInfoValue}>{item.distance}</Text>
          </View>
          <View style={styles.tripInfoRow}>
            <Text style={styles.tripInfoLabel}>Max Speed</Text>
            <Text style={styles.tripInfoValue}>{item.maxSpeed}</Text>
          </View>
        </View>
        {(item.events.hardBraking > 0 ||
          item.events.rapidAcceleration > 0 ||
          item.events.speeding > 0 ||
          item.events.phoneUsage > 0) && (
          <View style={styles.eventsContainer}>
            {item.events.hardBraking > 0 && (
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>
                  🛑 Hard Braking: {item.events.hardBraking}
                </Text>
              </View>
            )}
            {item.events.rapidAcceleration > 0 && (
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>
                  ⚡ Rapid Accel: {item.events.rapidAcceleration}
                </Text>
              </View>
            )}
            {item.events.speeding > 0 && (
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>
                  🚨 Speeding: {item.events.speeding}
                </Text>
              </View>
            )}
            {item.events.phoneUsage > 0 && (
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>
                  📱 Phone Usage: {item.events.phoneUsage}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  }

  const stats = calculateStats(trips);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Child Dashboard</Text>
          <Text style={styles.headerSubtitle}>
            Monitor your children's driving performance
          </Text>
        </View>

        {/* Child Selector */}
        {children.length > 0 && (
          <View style={styles.childSelector}>
            <Text style={styles.selectorLabel}>Select Child</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.childButtonsContainer}
            >
              {children.map((child) => (
                <TouchableOpacity
                  key={child.id}
                  style={[
                    styles.childButton,
                    selectedChild?.id === child.id && styles.childButtonActive,
                  ]}
                  onPress={() => setSelectedChild(child)}
                >
                  <Text
                    style={[
                      styles.childButtonText,
                      selectedChild?.id === child.id &&
                        styles.childButtonTextActive,
                    ]}
                  >
                    {child.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Loading data…</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : !selectedChild ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>👨‍👩‍👧‍👦</Text>
            <Text style={styles.emptyStateText}>No children available</Text>
            <Text style={styles.emptyStateSubtext}>
              Add children in the Children tab to view their driving data
            </Text>
          </View>
        ) : (
          <>
            {/* Statistics Card */}
            {stats && (
              <View style={styles.statsCard}>
                <Text style={styles.statsTitle}>
                  {selectedChild.name}'s Statistics
                </Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>{stats.totalTrips}</Text>
                    <Text style={styles.statLabel}>Total Trips</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {stats.totalDistance} km
                    </Text>
                    <Text style={styles.statLabel}>Total Distance</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text
                      style={[
                        styles.statValue,
                        { color: getScoreColor(stats.averageScore) },
                      ]}
                    >
                      {stats.averageScore}
                    </Text>
                    <Text style={styles.statLabel}>Avg Score</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Trips Section */}
            <View style={styles.tripsSection}>
              <Text style={styles.sectionTitle}>Trip History</Text>
              {trips.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateIcon}>🚗</Text>
                  <Text style={styles.emptyStateText}>
                    No trips recorded for {selectedChild.name} yet
                  </Text>
                  <Text style={styles.emptyStateSubtext}>
                    Trips will appear here once they start driving
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={trips}
                  keyExtractor={(item) => String(item.id)}
                  renderItem={renderTrip}
                  scrollEnabled={false}
                />
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: "#1E40AF",
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#BFDBFE",
    fontWeight: "500",
  },
  childSelector: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 12,
  },
  childButtonsContainer: {
    flexDirection: "row",
  },
  childButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
  },
  childButtonActive: {
    backgroundColor: "#3B82F6",
  },
  childButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  childButtonTextActive: {
    color: "#FFFFFF",
  },
  statsCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1E40AF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  tripsSection: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },
  tripCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  tripDate: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  tripRoute: {
    fontSize: 14,
    color: "#6B7280",
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  tripInfo: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
  },
  tripInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  tripInfoLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  tripInfoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  eventsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  eventBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  eventBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#991B1B",
  },
  emptyState: {
    padding: 60,
    alignItems: "center",
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
  },
  center: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },
  errorContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  errorText: {
    fontSize: 14,
    color: "#991B1B",
    fontWeight: "500",
  },
});
