function TaskCard({ task, deleteTask }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        margin: "10px",
        padding: "10px",
      }}
    >
      <h3>{task.title}</h3>

      <p>{task.description}</p>

      <p>
        Category: {task.category}
      </p>

      <p>
        Status: {task.status}
      </p>

      <button
        onClick={() =>
          deleteTask(task._id)
        }
      >
        Delete
      </button>
    </div>
  );
}

export default TaskCard;