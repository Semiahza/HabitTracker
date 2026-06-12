// functions/tasks/createTask.js
// POST /tasks — Buat task baru
// Lambda Function Name: habit-tracker-createTask

import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId, parseBody } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const body = parseBody(event);

    if (!body.title) {
      return error("Judul task wajib diisi", 400, "MISSING_TITLE");
    }

    const task = {
      userId,
      taskId: uuidv4(),
      title: body.title,
      description: body.description || "",
      status: "pending",
      dueDate: body.dueDate || null,
      attachmentUrl: body.attachmentUrl || null,
      createdAt: new Date().toISOString(),
    };

    await dynamo.send(
      new PutCommand({
        TableName: TABLES.TASKS,
        Item: task,
      })
    );

    return success(task, 201);
  } catch (err) {
    console.error("createTask error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal membuat task", 500);
  }
};
