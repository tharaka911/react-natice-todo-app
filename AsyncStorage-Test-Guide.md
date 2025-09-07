# AsyncStorage Persistence Test Guide

## How to Test AsyncStorage Data Persistence

### 🧪 Testing Steps:

1. **Open the App**
   - Start your React Native app
   - Navigate to the **Explore tab** (Tab 2)

2. **Add Some Test Data**
   - Tap the **"+" button** to add a few todos
   - Create items like:
     - "Test Todo 1"
     - "Test Todo 2"
     - "Test Todo 3"

3. **Verify Data is Saved**
   - Check that your todos appear in the list
   - Try editing one of the todos to make sure it updates

4. **Kill the App Completely**
   - **iOS Simulator**: Double-tap home button → swipe up on your app
   - **Android Emulator**: Use recent apps button → swipe away your app
   - **Physical Device**: Force close the app from app switcher

5. **Restart the App**
   - Launch the app again
   - Navigate to the **Explore tab**
   - ✅ Your todos should still be there!

### 🗑️ Clearing AsyncStorage Data:

If you want to clear all stored data for testing:

1. **Use the Clear Button**
   - In the Explore tab, tap the **🗑️ button** in the header
   - This will clear all AsyncStorage data immediately

2. **Alternative Method (Developer)**
   ```javascript
   // You can also clear from React Native Debugger console:
   AsyncStorage.clear()
   ```

### 🔄 Test Scenarios:

#### Scenario 1: Basic Persistence
1. Add 3 todos
2. Kill app
3. Restart app
4. ✅ All 3 todos should be there

#### Scenario 2: CRUD Operations
1. Add a todo
2. Edit the todo
3. Delete another todo
4. Kill app
5. Restart app
6. ✅ Changes should persist

#### Scenario 3: Clear and Restart
1. Add some todos
2. Tap the 🗑️ clear button
3. Kill app
4. Restart app
5. ✅ Should be empty (no todos)

### 📊 Debug Information:

Check the console logs for AsyncStorage operations:
- "Loaded todos from storage: [...]"
- "Todos saved to storage successfully"
- "All todos cleared from storage"

### 🔧 Technical Details:

- **Storage Key**: `@todos_storage`
- **Location**: Device's persistent storage
- **Format**: JSON array of todo objects
- **Persistence**: Survives app restarts, device reboots
- **Scope**: App-specific (isolated from other apps)

### 🆚 Comparison with Index Tab:

- **Index Tab (Tab 1)**: Uses API calls - data stored on server
- **Explore Tab (Tab 2)**: Uses AsyncStorage - data stored locally on device

Both tabs have identical functionality, just different storage mechanisms!
