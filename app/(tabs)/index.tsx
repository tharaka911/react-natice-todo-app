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

type Todo = {
  id?: number | string;
  title?: string;
  [key: string]: any;
};

export default function HomeScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTodos(); // initial fetch
    const interval = setInterval(fetchTodos, 10000); // fetch every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchTodos = () => {
    fetch("https://540d386149a3.ngrok-free.app/WebApplication2/todos")
      .then((response) => response.json())
      .then((data) => {
        if (data && Array.isArray(data.todosList)) {
          setTodos(data.todosList);
        } else {
          setTodos([]);
        }
        console.log("Fetched data:", data);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  };

  const handleAddTodo = async () => {
    if (!newTitle.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        "https://540d386149a3.ngrok-free.app/WebApplication2/todos",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: newTitle,
            description: newDescription,
          }),
        }
      );
      if (res.ok) {
        setNewTitle("");
        setNewDescription("");
        setModalVisible(false);
        // Immediately fetch updated todos after successful add
        fetchTodos();
      }
    } catch (e) {
      console.error("Error adding todo:", e);
    }
    setLoading(false);
  };

  // Sort todos by id descending (latest first)
  const sortedTodos = [...todos].sort((a, b) => {
    if (a.id && b.id) {
      return Number(b.id) - Number(a.id);
    }
    return 0;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#A1CEDC" />

      {/* Top Bar */}
      <View style={styles.header}>
        <ThemedText type="title">To-Do List</ThemedText>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <FlatList
          data={sortedTodos}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          renderItem={({ item }) => (
            <ThemedView style={styles.todoItem}>
              <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
              <ThemedText type="default">{item.description}</ThemedText>
            </ThemedView>
          )}
          ListEmptyComponent={<ThemedText>No todos found.</ThemedText>}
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
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  todoItem: {
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: "#007AFF",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelText: {
    color: "#007AFF",
    fontSize: 16,
    marginTop: 4,
  },
});
