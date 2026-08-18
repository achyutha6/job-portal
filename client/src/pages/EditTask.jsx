import { useParams } from "react-router-dom";

function EditTask() {
  const { id } = useParams();

  return (
    <div>
      <h2>Edit Task</h2>
      <p>Task ID: {id}</p>
    </div>
  );
}

export default EditTask;