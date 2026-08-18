import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import API from "../services/api";
import TaskCard from "../components/TaskCard";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } =
        await API.get("/tasks");

      setTasks(data);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);

      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredTasks =
    tasks.filter((task) =>
      task.title
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <div>
      <h1>Dashboard</h1>

      <Link to="/add-task">
        Add Task
      </Link>

      <br /><br />

      <input
        placeholder="Search Task"
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      {filteredTasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          deleteTask={deleteTask}
        />
      ))}
    </div>
  );
}

export default Dashboard;