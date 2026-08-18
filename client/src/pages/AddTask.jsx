import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AddTask() {
  const navigate = useNavigate();

  const [task, setTask] = useState({
    title: "",
    description: "",
    category: "Study",
    status: "Pending",
  });

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await API.post("/tasks", task);

      navigate("/dashboard");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h2>Add Task</h2>

      <form onSubmit={submitHandler}>
        <input
          placeholder="Title"
          onChange={(e) =>
            setTask({
              ...task,
              title: e.target.value,
            })
          }
        />

        <br /><br />

        <textarea
          placeholder="Description"
          onChange={(e) =>
            setTask({
              ...task,
              description:
                e.target.value,
            })
          }
        />

        <br /><br />

        <button type="submit">
          Add Task
        </button>
      </form>
    </div>
  );
}

export default AddTask;