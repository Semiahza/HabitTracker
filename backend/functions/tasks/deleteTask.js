// functions/tasks/deleteTask.js
// DELETE /tasks/{taskId} — Hapus task permanen
// Lambda Function Name: habit-tracker-deleteTask

import { DeleteCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const taskId = event.pathParameters?.taskId;

    if (!taskId) {
      return error("taskId diperlukan", 400, "MISSING_TASK_ID");
    }

    // Pastikan task milik user ini
    const existing = await dynamo.send(
      new GetCommand({
        TableName: TABLES.TASKS,
        Key: { userId, taskId },
      })
    );

    if (!existing.Item) {
      return error("Task tidak ditemukan", 404, "NOT_FOUND");
    }

    await dynamo.send(
      new DeleteCommand({
        TableName: TABLES.TASKS,
        Key: { userId, taskId },
      })
    );

    return success({ message: "Task berhasil dihapus", taskId });
  } catch (err) {
    console.error("deleteTask error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal menghapus task", 500);
  }
};
