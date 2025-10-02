// src/components/EmployeeDashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { taskAPI } from "../api";

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState({
    high: 1,
    medium: 1,
    low: 1
  });
  const [tasksPerPage] = useState(3); // Show 3 tasks per page per priority
  
  const navigate = useNavigate();

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "medium"
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await taskAPI.getAllTasks();
      setTasks(response.data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    navigate("/");
  };

  const handleTaskFormChange = (e) => {
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.createTask(taskForm);
      setShowTaskForm(false);
      setTaskForm({ title: "", description: "", dueDate: "", priority: "medium" });
      fetchTasks();
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate.split('T')[0],
      priority: task.priority
    });
    setShowTaskForm(true);
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.updateTask({
        title: editingTask.title,
        newTitle: taskForm.title !== editingTask.title ? taskForm.title : undefined,
        description: taskForm.description,
        dueDate: taskForm.dueDate,
        priority: taskForm.priority
      });
      setShowTaskForm(false);
      setEditingTask(null);
      setTaskForm({ title: "", description: "", dueDate: "", priority: "medium" });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDeleteTask = async (taskTitle) => {
    try {
      await taskAPI.deleteTask(taskTitle);
      setDeleteConfirm(null);
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleStatusToggle = async (taskTitle, currentStatus) => {
    try {
      const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
      await taskAPI.updateTask({ 
        title: taskTitle, 
        status: newStatus 
      });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "bg-red-50 border-red-200";
      case "medium": return "bg-yellow-50 border-yellow-200";
      case "low": return "bg-green-50 border-green-200";
      case "urgent": return "bg-purple-50 border-purple-200";
      default: return "bg-gray-50 border-gray-200";
    }
  };

  const getPriorityDot = (priority) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      case "urgent": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  // Pagination logic for each priority
  const getPaginatedTasks = (priority) => {
    const priorityTasks = tasks.filter(t => t.priority === priority);
    const page = currentPage[priority];
    const indexOfLastTask = page * tasksPerPage;
    const indexOfFirstTask = indexOfLastTask - tasksPerPage;
    return priorityTasks.slice(indexOfFirstTask, indexOfLastTask);
  };

  const getTotalPages = (priority) => {
    const priorityTasks = tasks.filter(t => t.priority === priority);
    return Math.ceil(priorityTasks.length / tasksPerPage);
  };

  const handlePageChange = (priority, newPage) => {
    setCurrentPage(prev => ({
      ...prev,
      [priority]: newPage
    }));
  };

  // Pagination component
  const PaginationControls = ({ priority }) => {
    const totalPages = getTotalPages(priority);
    const page = currentPage[priority];
    
    if (totalPages <= 1) return null;

    return (
      <div className="flex justify-center items-center mt-4 space-x-2">
        <button
          onClick={() => handlePageChange(priority, Math.max(1, page - 1))}
          disabled={page === 1}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        
        {[...Array(totalPages)].map((_, index) => {
          const pageNum = index + 1;
          return (
            <button
              key={pageNum}
              onClick={() => handlePageChange(priority, pageNum)}
              className={`px-3 py-1 text-sm rounded-md ${
                page === pageNum
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {pageNum}
            </button>
          );
        })}
        
        <button
          onClick={() => handlePageChange(priority, Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    );
  };

  const priorities = [
    { name: "High Priority", value: "high", count: tasks.filter(t => t.priority === "high").length },
    { name: "Medium Priority", value: "medium", count: tasks.filter(t => t.priority === "medium").length },
    { name: "Low Priority", value: "low", count: tasks.filter(t => t.priority === "low").length }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">Employee Dashboard</h1>
            <button
              onClick={handleLogout}
              className="text-red-600 hover:text-red-800 font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {priorities.map((priority) => (
            <div key={priority.value} className={`${getPriorityColor(priority.value)} rounded-lg border-2 p-6`}>
              {/* Priority Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${getPriorityDot(priority.value)} mr-2`}></div>
                  <h2 className="text-lg font-semibold text-gray-900">{priority.name}</h2>
                </div>
                <span className="text-sm text-gray-500">{priority.count} tasks</span>
              </div>

              {/* Tasks */}
              <div className="space-y-3 mb-4 min-h-[300px]">
                {getPaginatedTasks(priority.value).length > 0 ? (
                  getPaginatedTasks(priority.value).map((task) => (
                    <div key={task._id} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        {/* ✅ UPDATED: Clickable task title */}
                        <h3 
                          className="font-medium text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors duration-200" 
                          onClick={() => navigate(`/task/${encodeURIComponent(task.title)}`)}
                        >
                          {task.title}
                        </h3>
                        <div className="flex space-x-1">
                          {/* Status Toggle Button */}
                          <button
                            onClick={() => handleStatusToggle(task.title, task.status)}
                            className={`px-2 py-1 rounded text-xs ${
                              task.status === 'completed' 
                                ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                            }`}
                          >
                            {task.status === 'completed' ? 'Mark Pending' : 'Mark Complete'}
                          </button>
                          <button
                            onClick={() => handleEditTask(task)}
                            className="text-indigo-600 hover:text-indigo-800"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(task)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                        <span className={`px-2 py-1 rounded-full ${
                          task.status === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {task.status || 'pending'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    No {priority.value} priority tasks
                  </div>
                )}
              </div>

              {/* Pagination Controls */}
              <PaginationControls priority={priority.value} />

              {/* Add Task Button */}
              <button
                onClick={() => {
                  setEditingTask(null);
                  setTaskForm({ title: "", description: "", dueDate: "", priority: priority.value });
                  setShowTaskForm(true);
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center mt-4"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Task Form Modal */}
      {showTaskForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingTask ? "Edit Task" : "Create New Task"}
            </h3>
            <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleTaskFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={taskForm.description}
                  onChange={handleTaskFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={taskForm.dueDate}
                  onChange={handleTaskFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  name="priority"
                  value={taskForm.priority}
                  onChange={handleTaskFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskForm(false);
                    setEditingTask(null);
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {editingTask ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the task "{deleteConfirm.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteTask(deleteConfirm.title)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



/*import React, { useEffect, useState } from "react";
import "../styles.css";

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    // fake API data
    const mockTasks = [
      { _id: 1, title: "Fix bug #123", dueDate: "2025-10-05", status: "Pending", priority: "high" },
      { _id: 2, title: "Update docs", dueDate: "2025-10-07", status: "In Progress", priority: "medium" },
      { _id: 3, title: "Prepare report", dueDate: "2025-10-10", status: "Completed", priority: "low" }
    ];
    setTasks(mockTasks);
  }, []);

  const priorities = ["high", "medium", "low"]; // 👈 lowercase to match mock data

  return (
    <div className="dashboard">
      <h2>Employee Dashboard</h2>
      <div className="task-sections">
        {priorities.map(p => (
          <div key={p} className={`task-box ${p}`}>
            <h3>{p.charAt(0).toUpperCase() + p.slice(1)} Priority</h3>
            {tasks
              .filter(t => t.priority === p) // filter lowercase
              .map(task => (
                <div key={task._id} className="task-card">
                  <span>{task.title}</span>
                  <span>{task.dueDate}</span>
                  <span>{task.status}</span>
                  <button>Edit</button>
                  <button>Delete</button>
                </div>
              ))}
            <button>Add Task</button>
          </div>
        ))}
      </div>
    </div>
  );
}
*/