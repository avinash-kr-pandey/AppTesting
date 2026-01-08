// app/(tabs)/contractor.tsx
import { jobsDB } from "@/database/database";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ContractorJobsScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const localJobs = await jobsDB.getAllJobs();
      setJobs(localJobs);
    } catch (error) {
      console.error("Error loading jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadJobs();
    setRefreshing(false);
  };

  const handleAddJob = () => {
    router.push("/add-job" as any);
  };

  const handleViewJob = (jobId: string) => {
    router.push(`/job-details/${jobId}` as any);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <FlatList
        data={jobs}
        keyExtractor={(item) => item.local_id || item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={() => (
          <View style={{ padding: 16, paddingBottom: 8 }}>
            <Text style={{ fontSize: 24, fontWeight: "bold", color: "#0f172a" }}>
              My Jobs ({jobs.length})
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => handleViewJob(item.local_id || item.id)}
            style={{
              backgroundColor: "#ffffff",
              marginHorizontal: 16,
              marginBottom: 12,
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#e2e8f0",
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "600", color: "#0f172a", marginBottom: 8 }}>
              {item.title}
            </Text>
            <Text style={{ fontSize: 14, color: "#64748b", marginBottom: 4 }}>
              📍 {item.location}
            </Text>
            <Text style={{ fontSize: 14, color: "#475569", marginBottom: 12 }}>
              {item.description}
            </Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 16, fontWeight: "bold", color: "#3b82f6" }}>
                ${item.budget}
              </Text>
              <Text style={{ 
                fontSize: 12, 
                color: item.status === 'completed' ? '#10b981' : 
                       item.status === 'in_progress' ? '#0ea5e9' : '#f59e0b',
                fontWeight: "600"
              }}>
                {item.status?.toUpperCase()}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
          <View style={{ alignItems: "center", padding: 40 }}>
            <Text style={{ fontSize: 18, color: "#64748b", marginBottom: 16 }}>
              No jobs yet
            </Text>
            <TouchableOpacity
              onPress={handleAddJob}
              style={{ backgroundColor: "#3b82f6", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
            >
              <Text style={{ color: "#ffffff", fontWeight: "600" }}>
                Add Your First Job
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}