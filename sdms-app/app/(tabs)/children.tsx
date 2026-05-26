// app/(tabs)/children.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addChild, deleteChild, fetchChildren, updateChild } from "../../api";

type Child = {
  id: number;
  name: string;
  age: number;
  parentId: number;
};

export default function ChildrenScreen() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  
  // Form state
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const parentId = 1; // TODO: Get from auth context

  useEffect(() => {
    loadChildren();
  }, []);

  async function loadChildren() {
    try {
      setError(null);
      const data = await fetchChildren(parentId);
      setChildren(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load children");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddChild() {
    if (!name || !age) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setError(null);
      await addChild({ name, age: parseInt(age), parentId });
      setName("");
      setAge("");
      setShowAddForm(false);
      await loadChildren();
      Alert.alert("Success", "Child added successfully");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message || "Failed to add child");
    }
  }

  async function handleUpdateChild() {
    if (!editingChild || !name || !age) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setError(null);
      await updateChild(editingChild.id, { name, age: parseInt(age) });
      setEditingChild(null);
      setName("");
      setAge("");
      await loadChildren();
      Alert.alert("Success", "Child updated successfully");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message || "Failed to update child");
    }
  }

  async function handleDeleteChild(childId: number) {
    Alert.alert(
      "Delete Child",
      "Are you sure you want to delete this child?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteChild(childId);
              await loadChildren();
              Alert.alert("Success", "Child deleted successfully");
            } catch (err: any) {
              console.error(err);
              Alert.alert("Error", err.message || "Failed to delete child");
            }
          },
        },
      ]
    );
  }

  function startEdit(child: Child) {
    setEditingChild(child);
    setName(child.name);
    setAge(child.age.toString());
    setShowAddForm(true);
  }

  function cancelForm() {
    setShowAddForm(false);
    setEditingChild(null);
    setName("");
    setAge("");
  }

  function renderChild({ item }: { item: Child }) {
    return (
      <View style={styles.childCard}>
        <View style={styles.childAvatar}>
          <Text style={styles.childAvatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.childInfo}>
          <Text style={styles.childName}>{item.name}</Text>
          <Text style={styles.childAge}>Age {item.age}</Text>
        </View>
        <View style={styles.childActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => startEdit(item)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteChild(item.id)}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Manage Children</Text>
          <Text style={styles.headerSubtitle}>
            Add and manage children to monitor their driving
          </Text>
        </View>

        {/* Add Button / Form */}
        {!showAddForm ? (
          <View style={styles.addButtonContainer}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddForm(true)}
            >
              <Text style={styles.addButtonText}>+ Add Child</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingChild ? "Edit Child" : "Add New Child"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Child's Name"
              placeholderTextColor="#9CA3AF"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Age"
              placeholderTextColor="#9CA3AF"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <View style={styles.formButtons}>
              <TouchableOpacity
                style={[styles.formButton, styles.submitButton]}
                onPress={editingChild ? handleUpdateChild : handleAddChild}
              >
                <Text style={styles.formButtonText}>
                  {editingChild ? "Update" : "Add"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.formButton, styles.cancelButton]}
                onPress={cancelForm}
              >
                <Text style={[styles.formButtonText, styles.cancelButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Content */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Loading children…</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadChildren}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : children.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>👶</Text>
            <Text style={styles.emptyStateText}>No children added yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Add a child to start monitoring their driving behavior
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <Text style={styles.listTitle}>Your Children ({children.length})</Text>
            <FlatList
              data={children}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderChild}
              scrollEnabled={false}
            />
          </View>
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
  addButtonContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  addButton: {
    backgroundColor: "#10B981",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  formCard: {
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
  formTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#F9FAFB",
    color: "#1F2937",
  },
  formButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  formButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitButton: {
    backgroundColor: "#3B82F6",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
  },
  formButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  cancelButtonText: {
    color: "#6B7280",
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },
  childCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  childAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  childAvatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E40AF",
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },
  childAge: {
    fontSize: 14,
    color: "#6B7280",
  },
  childActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
  deleteButtonText: {
    color: "#EF4444",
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
    alignItems: "center",
  },
  errorText: {
    fontSize: 14,
    color: "#991B1B",
    fontWeight: "500",
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
