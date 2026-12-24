import { useState, useEffect } from "react";
import API from "../services/api";
import { 
  CheckSquare, Plus, Search, Filter, Calendar as CalendarIcon, 
  Clock, AlertCircle, CheckCircle2, AlertTriangle, User, Briefcase, 
  FileText, MessageSquare, Send, X, Trash2, Edit3, ShieldAlert,
  ChevronRight, ArrowRight, Check, CornerDownRight, Layers
} from "lucide-react";

export default function TasksAndApprovalsPage() {
  const [activeTab, setActiveTab] = useState("tasks");
  const [tasks, setTasks] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [bids, setBids] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [approvalStatusFilter, setApprovalStatusFilter] = useState("");

  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "", description: "", assignedTo: "", dueDate: "", priority: "medium", bidApplication: ""
  });

  const [taskComment, setTaskComment] = useState("");
  const [taskUpdateStatus, setTaskUpdateStatus] = useState("");

  const [approvalForm, setApprovalForm] = useState({
    bidApplication: "", approver: "", stageName: "Executive Review", level: 1, comments: ""
  });

  const [reviewAction, setReviewAction] = useState("approved");
  const [reviewComments, setReviewComments] = useState("");

  useEffect(() => {
    fetchData();
  }, [activeTab, statusFilter, priorityFilter, searchQuery, approvalStatusFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const bidsRes = await API.get("/bids");
      setBids(bidsRes.data || []);
      const membersRes = await API.get("/organizations/members");
      setMembers(membersRes.data || []);

      if (activeTab === "tasks") {
        const params = {};
        if (statusFilter) params.status = statusFilter;
        if (priorityFilter) params.priority = priorityFilter;
        if (searchQuery) params.search = searchQuery;
        const tasksRes = await API.get("/tasks", { params });
        setTasks(tasksRes.data || []);
      } else {
        const params = {};
        if (approvalStatusFilter) params.status = approvalStatusFilter;
        const approvalsRes = await API.get("/approvals", { params });
        setApprovals(approvalsRes.data || []);
      }
    } catch (err) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await API.post("/tasks", newTask);
      setSuccessMessage("Task created successfully");
      setShowCreateTaskModal(false);
      setNewTask({ title: "", description: "", assignedTo: "", dueDate: "", priority: "medium", bidApplication: "" });
      fetchData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      setError(err.message || "Failed to create task");
    }
  };

  const handleFetchTaskDetail = async (taskId) => {
    try {
      const res = await API.get(`/tasks/${taskId}`);
      setSelectedTask(res.data);
      setTaskUpdateStatus(res.data.status);
      setShowTaskDetailModal(true);
    } catch (err) {
      setError(err.message || "Failed to fetch task details");
    }
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    try {
      const payload = { status: taskUpdateStatus, comment: taskComment };
      const res = await API.put(`/tasks/${selectedTask._id}`, payload);
      setSelectedTask(res.data.data);
      setTaskComment("");
      setSuccessMessage("Task updated successfully");
      fetchData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      setError(err.message || "Failed to update task");
    }
  };

  const handleSubmitApproval = async (e) => {
    e.preventDefault();
    try {
      await API.post("/approvals", approvalForm);
      setSuccessMessage("Approval request submitted successfully");
      setShowApprovalModal(false);
      setApprovalForm({ bidApplication: "", approver: "", stageName: "Executive Review", level: 1, comments: "" });
      fetchData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      setError(err.message || "Failed to submit approval request");
    }
  };

  const handleReviewApproval = async (e) => {
    e.preventDefault();
    if (!selectedApproval) return;
    try {
      await API.put(`/approvals/${selectedApproval._id}`, { status: reviewAction, comments: reviewComments });
      setSuccessMessage(`Approval request ${reviewAction} successfully`);
      setShowReviewModal(false);
      setSelectedApproval(null);
      setReviewComments("");
      fetchData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      setError(err.message || "Failed to process approval review");
    }
  };

  const totalTasksCount = tasks.length;
  const pendingTasksCount = tasks.filter(t => t.status === "todo").length;
  const inProgressTasksCount = tasks.filter(t => t.status === "in_progress").length;
  const completedTasksCount = tasks.filter(t => t.status === "completed").length;
  const overdueTasksCount = tasks.filter(t => t.isOverdue).length;
  const pendingApprovalsCount = approvals.filter(a => a.status === "pending").length;

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "critical":
      case "urgent": return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">Urgent</span>;
      case "high": return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-700">High</span>;
      case "medium": return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Medium</span>;
      default: return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">Low</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Completed</span>;
      case "in_progress": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">In Progress</span>;
      case "review": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Review</span>;
      case "blocked": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">Blocked</span>;
      default: return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800">Pending</span>;
    }
  };

  const getApprovalStatusBadge = (status) => {
    switch (status) {
      case "approved": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Approved</span>;
      case "rejected": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">Rejected</span>;
      case "changes_requested": return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Changes Requested</span>;
      default: return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks & Executive Approvals</h1>
          <p className="text-sm text-slate-500 mt-1">Manage team tasks, track deadlines, and handle executive bid approval workflows.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={() => setShowApprovalModal(true)} className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-semibold border border-indigo-200">
            Submit for Approval
          </button>
          <button onClick={() => setShowCreateTaskModal(true)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm">
            Create Task
          </button>
        </div>
      </div>

      {successMessage && <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm">{successMessage}</div>}
      {error && <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-sm">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Tasks</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalTasksCount}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Tasks</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{pendingTasksCount}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">In Progress</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{inProgressTasksCount}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Completed</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{completedTasksCount}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overdue</p>
          <h3 className="text-2xl font-bold text-rose-600 mt-1">{overdueTasksCount}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Approvals</p>
          <h3 className="text-2xl font-bold text-indigo-600 mt-1">{pendingApprovalsCount}</h3>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <button onClick={() => setActiveTab("tasks")} className={`px-4 py-2 rounded-lg text-sm font-semibold ${activeTab === "tasks" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
            Tasks ({tasks.length})
          </button>
          <button onClick={() => setActiveTab("approvals")} className={`px-4 py-2 rounded-lg text-sm font-semibold ${activeTab === "approvals" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
            Executive Approvals ({approvals.length})
          </button>
        </div>

        {activeTab === "tasks" ? (
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
              <option value="">All Statuses</option>
              <option value="todo">Pending (To Do)</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        ) : (
          <select value={approvalStatusFilter} onChange={(e) => setApprovalStatusFilter(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
            <option value="">All Approval Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="changes_requested">Changes Requested</option>
          </select>
        )}
      </div>

      {loading ? (
        <div className="p-16 text-center bg-white rounded-xl border border-slate-200">Loading...</div>
      ) : activeTab === "tasks" ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {tasks.length === 0 ? (
            <div className="p-16 text-center">
              <h3 className="text-base font-semibold text-slate-800">No tasks found</h3>
              <button onClick={() => setShowCreateTaskModal(true)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Create Task</button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Task Title</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {tasks.map(task => (
                  <tr key={task._id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{task.title}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(task.status)}</td>
                    <td className="py-3.5 px-4">{getPriorityBadge(task.priority)}</td>
                    <td className="py-3.5 px-4">{task.assignedTo?.name || "Unassigned"}</td>
                    <td className="py-3.5 px-4 text-xs font-medium">{new Date(task.dueDate).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => handleFetchTaskDetail(task._id)} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {approvals.length === 0 ? (
            <div className="p-16 text-center">
              <h3 className="text-base font-semibold text-slate-800">No approval requests found</h3>
              <button onClick={() => setShowApprovalModal(true)} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">Submit Approval</button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Bid Application</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Requester</th>
                  <th className="py-3 px-4">Reviewer</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {approvals.map(approval => (
                  <tr key={approval._id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{approval.bidApplication?.title || "Bid"}</td>
                    <td className="py-3.5 px-4">{approval.stageName}</td>
                    <td className="py-3.5 px-4">{getApprovalStatusBadge(approval.status)}</td>
                    <td className="py-3.5 px-4">{approval.requestedBy?.name}</td>
                    <td className="py-3.5 px-4">{approval.approver?.name}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => { setSelectedApproval(approval); setShowReviewModal(true); }} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-semibold border border-indigo-200">
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {showCreateTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4">
            <h3 className="font-bold text-lg">Create New Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <input type="text" required placeholder="Task Title" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full px-3 py-2 border rounded text-sm" />
              <textarea placeholder="Description" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} className="w-full px-3 py-2 border rounded text-sm" />
              <select required value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="">Select Assignee</option>
                {members.map(m => <option key={m.user?._id || m._id} value={m.user?._id || m._id}>{m.user?.name || m.name}</option>)}
              </select>
              <input type="date" required value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} className="w-full px-3 py-2 border rounded text-sm" />
              <select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
              </select>
              <select value={newTask.bidApplication} onChange={e => setNewTask({...newTask, bidApplication: e.target.value})} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="">Link Bid (Optional)</option>
                {bids.map(b => <option key={b._id} value={b._id}>{b.title}</option>)}
              </select>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowCreateTaskModal(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded text-sm">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskDetailModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg">{selectedTask.title}</h3>
            <p className="text-sm text-slate-600">{selectedTask.description || "No description"}</p>
            <form onSubmit={handleUpdateTask} className="space-y-3 bg-slate-50 p-4 rounded border">
              <select value={taskUpdateStatus} onChange={e => setTaskUpdateStatus(e.target.value)} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="todo">Pending</option><option value="in_progress">In Progress</option><option value="review">Review</option><option value="completed">Completed</option><option value="blocked">Blocked</option>
              </select>
              <input type="text" placeholder="Add comment..." value={taskComment} onChange={e => setTaskComment(e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded text-sm">Update Task</button>
            </form>
            <button onClick={() => setShowTaskDetailModal(false)} className="px-4 py-2 border rounded text-sm">Close</button>
          </div>
        </div>
      )}

      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4">
            <h3 className="font-bold text-lg">Submit for Executive Approval</h3>
            <form onSubmit={handleSubmitApproval} className="space-y-4">
              <select required value={approvalForm.bidApplication} onChange={e => setApprovalForm({...approvalForm, bidApplication: e.target.value})} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="">Select Bid Application</option>
                {bids.map(b => <option key={b._id} value={b._id}>{b.title}</option>)}
              </select>
              <select required value={approvalForm.approver} onChange={e => setApprovalForm({...approvalForm, approver: e.target.value})} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="">Select Reviewer</option>
                {members.map(m => <option key={m.user?._id || m._id} value={m.user?._id || m._id}>{m.user?.name || m.name}</option>)}
              </select>
              <textarea placeholder="Comments" value={approvalForm.comments} onChange={e => setApprovalForm({...approvalForm, comments: e.target.value})} className="w-full px-3 py-2 border rounded text-sm" />
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowApprovalModal(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded text-sm">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReviewModal && selectedApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4">
            <h3 className="font-bold text-lg">Review Approval</h3>
            <form onSubmit={handleReviewApproval} className="space-y-4">
              <select value={reviewAction} onChange={e => setReviewAction(e.target.value)} className="w-full px-3 py-2 border rounded text-sm bg-white">
                <option value="approved">Approve</option>
                <option value="changes_requested">Request Changes</option>
                <option value="rejected">Reject</option>
              </select>
              <textarea required placeholder="Justification / Comments" value={reviewComments} onChange={e => setReviewComments(e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowReviewModal(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded text-sm">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
