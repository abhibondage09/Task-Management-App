const message = document.getElementById("message");
const authSection = document.getElementById("auth-section");
const taskSection = document.getElementById("task-section");

function showMessage(text, success = false) {
  message.textContent = text;
  message.style.background = success ? "#d4edda" : "#ffe0e6";
  message.style.color = success ? "#155724" : "#b00020";
}

// Register
document.getElementById("register-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("register-name").value;
  const email = document.getElementById("register-email").value;
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById("register-confirm-password").value;

if (password !== confirmPassword) {
  return showMessage("Passwords do not match.");
}

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return showMessage(data.message);
    }

    showMessage("Registration successful! You can now log in.", true);
    document.getElementById("register-form").reset();
  } catch (error) {
    showMessage("Something went wrong. Please try again.");
  }
});

// Login
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return showMessage(data.message);
    }

    localStorage.setItem("token", data.token);

    showMessage("Login successful!", true);

    authSection.style.display = "none";
    taskSection.style.display = "block";

    loadTasks();
  } catch (error) {
    showMessage("Something went wrong. Please try again.");
  }
});
// ================= TASK MANAGEMENT =================

async function loadTasks() {
    const token = localStorage.getItem("token");

    if (!token) {
        showMessage("Please login again.");
        return;
    }

    try {
        const response = await fetch("/api/tasks", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return showMessage(data.message || "Failed to load tasks.");
        }

        const taskList = document.getElementById("task-list");
        taskList.innerHTML = "";

        if (data.length === 0) {
            taskList.innerHTML = "<p>No tasks yet. Add your first task!</p>";
            return;
        }

        data.forEach(task => {
            const taskDiv = document.createElement("div");
            taskDiv.className = "task-item";

            taskDiv.innerHTML = `
                <h3>${task.title}</h3>
                <p>${task.description || "No description"}</p>
                <p>Due Date: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</p>
                <button onclick="updateTask('${task._id}')">Edit</button>
<button onclick="deleteTask('${task._id}')">Delete</button>
            `;

            taskList.appendChild(taskDiv);
        });

    } catch (error) {
        console.error("Load tasks error:", error);
        showMessage("Something went wrong. Please try again.");
    }
}


// Add Task

document.getElementById("task-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("task-title").value;
    const description = document.getElementById("task-description").value;
    const dueDate = document.getElementById("task-due-date").value;
    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title,
                description,
                dueDate
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return showMessage(data.message || "Failed to create task.");
        }

        showMessage("Task added successfully!", true);

        document.getElementById("task-form").reset();

        loadTasks();

    } catch (error) {
        console.error("Create task error:", error);
        showMessage("Something went wrong. Please try again.");
    }
});


// Delete Task

async function deleteTask(id) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return showMessage(data.message || "Failed to delete task.");
        }

        showMessage("Task deleted successfully!", true);

        loadTasks();

    } catch (error) {
        console.error("Delete task error:", error);
        showMessage("Something went wrong. Please try again.");
    }
}


// Logout

document.getElementById("logout-button").addEventListener("click", () => {
    localStorage.removeItem("token");

    document.getElementById("task-section").style.display = "none";
    document.getElementById("auth-section").style.display = "block";

    showMessage("Logged out successfully.", true);
});
// ================= EDIT / UPDATE TASK =================

async function updateTask(id) {
    const token = localStorage.getItem("token");

    const newTitle = prompt("Enter new task title:");
    if (newTitle === null || newTitle.trim() === "") {
        return;
    }

    const newDescription = prompt("Enter new description:");
    if (newDescription === null) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title: newTitle,
                description: newDescription
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return showMessage(data.message || "Failed to update task.");
        }

        showMessage("Task updated successfully!", true);
        loadTasks();

    } catch (error) {
        console.error("Update task error:", error);
        showMessage("Something went wrong. Please try again.");
    }
}
