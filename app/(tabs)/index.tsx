import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Type definition for Todo items
type Todo = {
  id?: number | string;
  title?: string;
  description?: string;
  [key: string]: any; // Allow additional properties from API
};

// API base URL - consider moving to environment variables in production
const API_BASE_URL = "https://540d386149a3.ngrok-free.app/WebApplication2/todos";

/**
 * Main HomeScreen component for the Todo List application
 * Handles CRUD operations: Create, Read, Update, Delete todos
 */
export default function HomeScreen() {
  // State management for todos and UI
  const [todos, setTodos] = useState<Todo[]>([]);
  const [modalVisible, setModalVisible] = useState(false); // Add todo modal
  const [editModalVisible, setEditModalVisible] = useState(false); // Edit todo modal
  const [newTitle, setNewTitle] = useState(""); // Form input for title
  const [newDescription, setNewDescription] = useState(""); // Form input for description
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null); // Currently editing todo
  const [loading, setLoading] = useState(false); // Loading state for API calls

  // Initialize component and set up polling for real-time updates
  useEffect(() => {
    fetchTodos(); // Load todos on component mount
    // const interval = setInterval(fetchTodos, 10000); // Poll every 10 seconds for updates
    // return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  /**
   * Fetches all todos from the API
   * Handles both successful responses and errors gracefully
   */
  const fetchTodos = () => {
    fetch(API_BASE_URL)
      .then((response) => response.json())
      .then((data) => {
        // API returns data in { todosList: [...] } format
        if (data && Array.isArray(data.todosList)) {
          setTodos(data.todosList);
        } else {
          setTodos([]); // Fallback to empty array if data structure is unexpected
        }
        console.log("Fetched data:", data);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
        // Could add user-facing error handling here (toast, alert, etc.)
      });
  };

  /**
   * Helper function to reset form inputs
   * Used after successful operations or when cancelling
   */
  const resetForm = () => {
    setNewTitle("");
    setNewDescription("");
  };

  /**
   * Creates a new todo item
   * Validates input, sends POST request, and refreshes the list
   */
  const handleAddTodo = async () => {
    // Validation: Don't allow empty titles
    if (!newTitle.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch(API_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
        }),
      });
      
      if (res.ok) {
        // Success: Clear form, close modal, and refresh list
        resetForm();
        setModalVisible(false);
        fetchTodos(); // Immediately sync with server
      } else {
        console.error("Failed to add todo, status:", res.status);
      }
    } catch (error) {
      console.error("Error adding todo:", error);
      // Could add user-facing error handling here
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes a todo item with optimistic UI updates
   * Immediately removes from UI, then syncs with server
   * @param id - The ID of the todo to delete
   */
  const handleDeleteTodo = async (id: number | string) => {
    try {
      console.log("Deleting todo with id:", id);
      
      // Optimistic update: Remove from UI immediately for better UX
      setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
      
      const res = await fetch(`${API_BASE_URL}?id=${id}`, {
        method: "DELETE",
      });
      
      console.log("Delete response status:", res.status);
      
      if (res.ok) {
        console.log("Delete successful");
        fetchTodos(); // Sync with server to ensure consistency
      } else {
        console.error("Delete failed with status:", res.status);
        fetchTodos(); // Restore from server if delete failed
      }
    } catch (error) {
      console.error("Error deleting todo:", error);
      fetchTodos(); // Restore from server on network error
    }
  };

  /**
   * Prepares a todo for editing
   * Populates the form with existing data and opens edit modal
   * @param todo - The todo item to edit
   */
  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setNewTitle(todo.title || "");
    setNewDescription(todo.description || "");
    setEditModalVisible(true);
  };

  /**
   * Updates an existing todo item
   * Sends PUT request with updated data and refreshes the list
   */
  const handleUpdateTodo = async () => {
    // Validation: Ensure we have a todo to edit and a valid title
    if (!editingTodo || !newTitle.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch(API_BASE_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingTodo.id,
          title: newTitle,
          description: newDescription,
        }),
      });
      
      if (res.ok) {
        // Success: Clear form, close modal, and refresh list
        resetForm();
        setEditModalVisible(false);
        setEditingTodo(null);
        fetchTodos(); // Immediately sync with server
      } else {
        console.error("Failed to update todo, status:", res.status);
      }
    } catch (error) {
      console.error("Error updating todo:", error);
      // Could add user-facing error handling here
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles cancellation of edit modal
   * Clears form and resets editing state
   */
  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingTodo(null);
    resetForm();
  };

  // Sort todos by ID in descending order (newest first)
  const sortedTodos = [...todos].sort((a, b) => {
    if (a.id && b.id) {
      return Number(b.id) - Number(a.id);
    }
    return 0;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Status bar configuration for proper appearance */}
      <StatusBar barStyle="dark-content" backgroundColor="#A1CEDC" />

      {/* Header with title and add button */}
      <View style={styles.header}>
        <ThemedText type="title">To-Do List</ThemedText>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => setModalVisible(true)}
          accessibilityLabel="Add new todo"
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Main content area */}
      <View style={styles.content}>
        <FlatList
          data={sortedTodos}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          renderItem={({ item }) => (
            <ThemedView style={styles.todoItem}>
              {/* Todo content (title and description) */}
              <View style={styles.todoContent}>
                <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                <ThemedText type="default">{item.description}</ThemedText>
              </View>
              
              {/* Action buttons container */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditTodo(item)}
                  accessibilityLabel="Edit todo"
                >
                  <Text style={styles.editButtonText}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteTodo(item.id!)}
                  accessibilityLabel="Delete todo"
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </ThemedView>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <ThemedText>No todos found. Tap + to add your first todo!</ThemedText>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Modal for adding todo */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>Add Todo</Text>
              <TextInput
                style={styles.input}
                placeholder="Title"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Description"
                value={newDescription}
                onChangeText={setNewDescription}
              />
              <TouchableOpacity style={styles.saveButton} onPress={handleAddTodo} disabled={loading}>
                <Text style={styles.saveButtonText}>
                  {loading ? "Adding..." : "Add"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal for editing todo */}
        <Modal
          visible={editModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>Edit Todo</Text>
              <TextInput
                style={styles.input}
                placeholder="Title"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Description"
                value={newDescription}
                onChangeText={setNewDescription}
              />
              <TouchableOpacity style={styles.saveButton} onPress={handleUpdateTodo} disabled={loading}>
                <Text style={styles.saveButtonText}>
                  {loading ? "Updating..." : "Update"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleCancelEdit()}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Main container styles
  container: {
    flex: 1,
    backgroundColor: "#A1CEDC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 50,
    backgroundColor: "#A1CEDC",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  content: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },

  // Todo item styles
  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    elevation: 1, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  todoContent: {
    flex: 1,
    marginRight: 8,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },

  // Button styles
  addButton: {
    backgroundColor: "#007AFF",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  editButton: {
    backgroundColor: "#e3f2fd",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#bbdefb",
  },
  editButtonText: {
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: "#f8f9fa",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#dee2e6",
  },
  deleteButtonText: {
    fontSize: 18,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },

  // Form styles
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  saveButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 8,
    minWidth: 100,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
  cancelText: {
    color: "#007AFF",
    fontSize: 16,
    marginTop: 4,
    textAlign: "center",
  },
});
