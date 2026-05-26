// app/(tabs)/index.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { createTrip, fetchProfile, fetchTrips } from "../../api";

type Trip = {
  id: number | string;
  distanceMeters: number;
  durationSec: number;
  avgSpeedKph: number;
  maxSpeedKph: number;
  score: number | null;
};

type Profile = {
  totalTrips: number;
  totalDistanceMeters: number;
  totalDurationSec: number;
  averageSpeedKph: number | null;
  averageScore: number | null;
};

export default function IndexScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trip recording state
  const [isRecording, setIsRecording] = useState(false);
  const [tripStartTime, setTripStartTime] = useState<number | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRecording && tripStartTime) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - tripStartTime) / 1000);
        setRecordingDuration(elapsed);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, tripStartTime]);

  async function loadData() {
    try {
      setError(null);
      const [p, t] = await Promise.all([fetchProfile(), fetchTrips()]);
      setProfile(p);
      setTrips(t);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  async function handleStartTrip() {
    setIsRecording(true);
    setTripStartTime(Date.now());
    setRecordingDuration(0);
  }

  async function handleStopTrip() {
    if (!isRecording || !tripStartTime) return;

    setIsRecording(false);

    const endTime = Date.now();
    const durationMs = endTime - tripStartTime;
    const durationSec = Math.max(Math.round(durationMs / 1000), 1);

    // Walking speed: average ~1.4 m/s (5 km/h), range 0.8-2.0 m/s
    // For demo: simulate realistic walking with some variation
    const baseWalkingSpeed = 1.4; // meters per second
    const speedVariation = 0.3; // ±30% variation
    const walkingSpeed = baseWalkingSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const distanceMeters = Math.round(durationSec * walkingSpeed);
    
    // Calculate speeds in km/h (walking range: 3-7 km/h typically)
    const avgSpeedKph = (distanceMeters / durationSec) * 3.6;
    // Max speed slightly higher (occasional faster walking/running)
    const maxSpeedKph = avgSpeedKph + (Math.random() * 2 + 1);

    // Generate some random events for demo (walking-appropriate)
    // Lower probability of events for walking vs driving
    const harshAccel = Math.random() < 0.2 ? Math.floor(Math.random() * 2) : 0; // 20% chance, 0-1 events
    const harshBrake = Math.random() < 0.15 ? Math.floor(Math.random() * 2) : 0; // 15% chance, 0-1 events
    const harshCorner = Math.random() < 0.1 ? Math.floor(Math.random() * 2) : 0; // 10% chance, 0-1 events
    // Overspeed: if max speed > 8 km/h (running), count seconds
    const overspeedSec = maxSpeedKph > 8 ? Math.floor((maxSpeedKph - 8) * durationSec / 10) : 0;

    const tripPayload = {
      distanceMeters,
      durationSec,
      avgSpeedKph: Math.round(avgSpeedKph * 10) / 10, // Round to 1 decimal
      maxSpeedKph: Math.round(maxSpeedKph * 10) / 10,
      events: {
        harshAccel,
        harshBrake,
        harshCorner,
        overspeedSec,
      },
    };

    try {
      setError(null);
      await createTrip(tripPayload);
      await loadData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create trip");
    } finally {
      setTripStartTime(null);
      setRecordingDuration(0);
    }
  }

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  function getScoreColor(score: number | null): string {
    if (score === null) return "#9CA3AF";
    if (score >= 90) return "#10B981";
    if (score >= 75) return "#F59E0B";
    return "#EF4444";
  }

  function renderTrip({ item }: { item: Trip }) {
    const scoreColor = getScoreColor(item.score);
    return (
      <View style={styles.tripCard}>
        <View style={styles.tripHeader}>
          <View style={styles.tripIdBadge}>
            <Text style={styles.tripIdText}>#{item.id}</Text>
          </View>
          <View style={[styles.scoreBadge, { backgroundColor: scoreColor }]}>
            <Text style={styles.scoreText}>
              {item.score !== null && item.score !== undefined
                ? item.score.toFixed(1)
                : "N/A"}
            </Text>
          </View>
        </View>
        <View style={styles.tripDetails}>
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Distance</Text>
            <Text style={styles.tripDetailValue}>
              {(item.distanceMeters / 1000).toFixed(2)} km
            </Text>
          </View>
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Duration</Text>
            <Text style={styles.tripDetailValue}>
              {(item.durationSec / 60).toFixed(1)} min
            </Text>
          </View>
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Max Speed</Text>
            <Text style={styles.tripDetailValue}>
              {item.maxSpeedKph.toFixed(1)} km/h
            </Text>
          </View>
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Score</Text>
            <Text
              style={[
                styles.tripDetailValue,
                { color: scoreColor, fontWeight: "700" },
              ]}
            >
              {item.score !== null && item.score !== undefined
                ? item.score.toFixed(1)
                : "N/A"}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Activity Dashboard</Text>
          <Text style={styles.headerSubtitle}>Track your movement performance</Text>
        </View>

        {/* Recording Status */}
        {isRecording && (
          <View style={styles.recordingBanner}>
            <View style={styles.recordingIndicator} />
            <Text style={styles.recordingText}>
              Recording • {formatTime(recordingDuration)}
            </Text>
          </View>
        )}

        {/* Trip Control Buttons */}
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.startButton,
              isRecording && styles.controlButtonDisabled,
            ]}
            onPress={handleStartTrip}
            disabled={isRecording}
          >
            <Text style={styles.controlButtonText}>
              {isRecording ? "Recording..." : "Start Activity"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.stopButton,
              !isRecording && styles.controlButtonDisabled,
            ]}
            onPress={handleStopTrip}
            disabled={!isRecording}
          >
            <Text style={styles.controlButtonText}>Stop Activity</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Loading data…</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : (
          <>
            {/* Profile Stats */}
            {profile && (
              <View style={styles.profileCard}>
                <Text style={styles.cardTitle}>Your Statistics</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>{profile.totalTrips}</Text>
                    <Text style={styles.statLabel}>Total Trips</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {(profile.totalDistanceMeters / 1000).toFixed(1)}
                    </Text>
                    <Text style={styles.statLabel}>km Traveled</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {profile.averageScore != null
                        ? profile.averageScore.toFixed(0)
                        : "N/A"}
                    </Text>
                    <Text style={styles.statLabel}>Avg Score</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {profile.averageSpeedKph != null
                        ? profile.averageSpeedKph.toFixed(0)
                        : "N/A"}
                    </Text>
                    <Text style={styles.statLabel}>Avg Speed</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Trips List */}
            <View style={styles.tripsSection}>
              <Text style={styles.sectionTitle}>Recent Activities</Text>
              {trips.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    No activities recorded yet
                  </Text>
                  <Text style={styles.emptyStateSubtext}>
                    Start an activity to begin tracking your movement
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
  recordingBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEE2E2",
    padding: 12,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  recordingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#EF4444",
    marginRight: 8,
  },
  recordingText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#991B1B",
  },
  controlsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startButton: {
    backgroundColor: "#10B981",
  },
  stopButton: {
    backgroundColor: "#EF4444",
  },
  controlButtonDisabled: {
    backgroundColor: "#E5E7EB",
    opacity: 0.5,
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  profileCard: {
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
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statBox: {
    flex: 1,
    minWidth: "45%",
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
    alignItems: "center",
    marginBottom: 12,
  },
  tripIdBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tripIdText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E40AF",
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  scoreText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  tripDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tripDetailItem: {
    flex: 1,
  },
  tripDetailLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
    fontWeight: "500",
  },
  tripDetailValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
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
