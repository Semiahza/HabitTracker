// functions/tasks/updateTask.js
// PUT /tasks/{taskId} — Edit task atau tandai sebagai done
// Lambda Function Name: habit-tracker-updateTask

import { UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId, parseBody } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const taskId = event.pathParameters?.taskId;
    const body = parseBody(event);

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

    // Build update expression dynamically
    const updates = [];
    const values = {};
    const names = {};

    if (body.title !== undefined) {
      updates.push("#title = :title");
      names["#title"] = "title";
      values[":title"] = body.title;
    }
    if (body.description !== undefined) {
      updates.push("description = :desc");
      values[":desc"] = body.description;
    }
    if (body.status !== undefined) {
      if (!["pending", "done"].includes(body.status)) {
        return error("Status harus 'pending' atau 'done'", 400, "INVALID_STATUS");
      }
      updates.push("#s = :status");
      names["#s"] = "status";
      values[":status"] = body.status;

      // Simpan waktu selesai jika done
      if (body.status === "done") {
        updates.push("completedAt = :completedAt");
        values[":completedAt"] = new Date().toISOString();
      }
    }
    if (body.dueDate !== undefined) {
      updates.push("dueDate = :dueDate");
      values[":dueDate"] = body.dueDate;
    }
    if (body.attachmentUrl !== undefined) {
      updates.push("attachmentUrl = :attachmentUrl");
      values[":attachmentUrl"] = body.attachmentUrl;
    }

    if (updates.length === 0) {
      return error("Tidak ada field yang diupdate", 400, "NO_UPDATES");
    }

    updates.push("updatedAt = :updatedAt");
    values[":updatedAt"] = new Date().toISOString();

    const result = await dynamo.send(
      new UpdateCommand({
        TableName: TABLES.TASKS,
        Key: { userId, taskId },
        UpdateExpression: `SET ${updates.join(", ")}`,
        ExpressionAttributeValues: values,
        ExpressionAttributeNames: Object.keys(names).length > 0 ? names : undefined,
        ReturnValues: "ALL_NEW",
      })
    );

    return success(result.Attributes);
  } catch (err) {
    console.error("updateTask error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal mengupdate task", 500);
  }
};
