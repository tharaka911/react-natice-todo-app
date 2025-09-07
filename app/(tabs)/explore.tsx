import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  id: string;
  title: string;
  description: string;
  createdAt: string;
};

// AsyncStorage key for storing todos
const TODOS_STORAGE_KEY = '@todos_storage';

/**
 * Explore Screen component with Local Storage (AsyncStorage)
 * Handles CRUD operations without API calls - all data stored locally
 */
export default function ExploreScreen() {
  // State management for todos and UI
  const [todos, setTodos] = useState<Todo[]>([]);
  const [modalVisible, setModalVisible] = useState(false); // Add todo modal
  const [editModalVisible, setEditModalVisible] = useState(false); // Edit todo modal
  const [newTitle, setNewTitle] = useState(""); // Form input for title
  const [newDescription, setNewDescription] = useState(""); // Form input for description
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null); // Currently editing todo
  const [loading, setLoading] = useState(false); // Loading state for operations

  // Load todos from AsyncStorage on component mount
  useEffect(() => {
    loadTodos();
  }, []);

  /**
   * Helper function to generate unique IDs for todos
   */
  const generateId = (): string => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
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
   * Loads all todos from AsyncStorage
   * Handles parsing and error cases gracefully
   */
  const loadTodos = async () => {
    try {
      const storedTodos = await AsyncStorage.getItem(TODOS_STORAGE_KEY);
      if (storedTodos) {
        const parsedTodos: Todo[] = JSON.parse(storedTodos);
        setTodos(parsedTodos);
        console.log("Loaded todos from storage:", parsedTodos);
      } else {
        setTodos([]);
        console.log("No todos found in storage");
      }
    } catch (error) {
      console.error("Error loading todos from storage:", error);
      setTodos([]);
    }
  };

  /**
   * Saves todos array to AsyncStorage
   * @param todosToSave - Array of todos to save
   */
  const saveTodos = async (todosToSave: Todo[]) => {
    try {
      await AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todosToSave));
      console.log("Todos saved to storage successfully");
    } catch (error) {
      console.error("Error saving todos to storage:", error);
    }
  };

  /**
   * Clears all todos from AsyncStorage
   * Useful for testing and debugging purposes
   */
  const clearAllTodos = async () => {
    try {
      await AsyncStorage.removeItem(TODOS_STORAGE_KEY);
      setTodos([]);
      console.log("All todos cleared from storage");
    } catch (error) {
      console.error("Error clearing todos from storage:", error);
    }
  };

  /**
   * Creates a new todo item and saves to AsyncStorage
   * Validates input, creates todo with unique ID, and updates storage
   */
  const handleAddTodo = async () => {
    // Validation: Don't allow empty titles
    if (!newTitle.trim()) return;
    
    setLoading(true);
    try {
      // Create new todo with unique ID and timestamp
      const newTodo: Todo = {
        id: generateId(),
        title: newTitle.trim(),
        description: newDescription.trim(),
        createdAt: new Date().toISOString(),
      };
      
      // Add to current todos array
      const updatedTodos = [newTodo, ...todos];
      setTodos(updatedTodos);
      
      // Save to AsyncStorage
      await saveTodos(updatedTodos);
      
      // Success: Clear form and close modal
      resetForm();
      setModalVisible(false);
      console.log("Todo added successfully:", newTodo);
    } catch (error) {
      console.error("Error adding todo:", error);
      // Restore previous state if save failed
      loadTodos();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes a todo item with optimistic UI updates
   * Immediately removes from UI, then syncs with server
   * @param id - The ID of the todo to delete
   */
  /**
   * Deletes a todo item from AsyncStorage
   * Uses optimistic updates for better UX
   */
  const handleDeleteTodo = async (id: number | string) => {
    // Store original state for potential rollback
    const originalTodos = [...todos];
    
    // Optimistic update: Remove from UI immediately
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    
    setLoading(true);
    try {
      // Save updated list to AsyncStorage
      await saveTodos(updatedTodos);
      console.log("Todo deleted successfully:", id);
    } catch (error) {
      console.error("Error deleting todo:", error);
      // Rollback: Restore original state if delete failed
      setTodos(originalTodos);
    } finally {
      setLoading(false);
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
   * Updates an existing todo item in AsyncStorage
   * Uses optimistic updates for better UX
   */
  const handleUpdateTodo = async () => {
    // Validation: Ensure we have a todo to edit and a valid title
    if (!editingTodo || !newTitle.trim()) return;
    
    // Store original state for potential rollback
    const originalTodos = [...todos];
    
    setLoading(true);
    try {
      // Update the todo item
      const updatedTodo: Todo = {
        ...editingTodo,
        title: newTitle.trim(),
        description: newDescription.trim(),
      };
      
      // Update in current todos array
      const updatedTodos = todos.map(todo => 
        todo.id === editingTodo.id ? updatedTodo : todo
      );
      setTodos(updatedTodos);
      
      // Save to AsyncStorage
      await saveTodos(updatedTodos);
      
      // Success: Clear form and close modal
      resetForm();
      setEditModalVisible(false);
      setEditingTodo(null);
      console.log("Todo updated successfully:", updatedTodo);
    } catch (error) {
      console.error("Error updating todo:", error);
      // Rollback: Restore original state if update failed
      setTodos(originalTodos);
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

      {/* Header with title and action buttons */}
      <View style={styles.header}>
        <ThemedText type="title">async-storage </ThemedText>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.clearButton]} 
            onPress={clearAllTodos}
            accessibilityLabel="Clear all todos"
          >
            <Text style={styles.clearButtonText}>🗑️</Text>
            <Text style={styles.buttonLabel}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.addButtonHeader]} 
            onPress={() => setModalVisible(true)}
            accessibilityLabel="Add new todo"
          >
            <Text style={styles.addButtonText}>+</Text>
            <Text style={styles.buttonLabel}>Add</Text>
          </TouchableOpacity>
        </View>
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
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionButton: {
    width: 60,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    paddingVertical: 4,
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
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
  addButtonHeader: {
    backgroundColor: "#007AFF",
  },
  clearButton: {
    backgroundColor: "#FF3B30",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 16,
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
