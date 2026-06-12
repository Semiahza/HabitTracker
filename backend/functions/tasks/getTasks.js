// functions/tasks/getTasks.js
// GET /tasks — Ambil semua task milik user
// Lambda Function Name: habit-tracker-getTasks

import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);

    // Optional filter by status dari query string
    const statusFilter = event.queryStringParameters?.status;

    let params = {
      TableName: TABLES.TASKS,
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: { ":uid": userId },
    };

    if (statusFilter) {
      params.FilterExpression = "#s = :status";
      params.ExpressionAttributeNames = { "#s": "status" };
      params.ExpressionAttributeValues[":status"] = statusFilter;
    }

    const result = await dynamo.send(new QueryCommand(params));

    // Sort: pending dulu, lalu done, urutkan by createdAt desc
    const tasks = (result.Items || []).sort((a, b) => {
      if (a.status === b.status) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return a.status === "pending" ? -1 : 1;
    });

    return success({ tasks, count: tasks.length });
  } catch (err) {
    console.error("getTasks error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal mengambil task", 500);
  }
};
