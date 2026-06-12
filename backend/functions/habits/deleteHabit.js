// functions/habits/deleteHabit.js
// DELETE /habits/{habitId} — Soft delete habit (isActive = false)
// Lambda Function Name: habit-tracker-deleteHabit

import { UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const habitId = event.pathParameters?.habitId;

    if (!habitId) {
      return error("habitId diperlukan", 400, "MISSING_HABIT_ID");
    }

    // Pastikan habit milik user ini
    const existing = await dynamo.send(
      new GetCommand({
        TableName: TABLES.HABITS,
        Key: { userId, habitId },
      })
    );

    if (!existing.Item) {
      return error("Habit tidak ditemukan", 404, "NOT_FOUND");
    }

    // Soft delete: set isActive = false
    await dynamo.send(
      new UpdateCommand({
        TableName: TABLES.HABITS,
        Key: { userId, habitId },
        UpdateExpression: "SET isActive = :false",
        ExpressionAttributeValues: { ":false": false },
      })
    );

    return success({ message: "Habit berhasil dihapus", habitId });
  } catch (err) {
    console.error("deleteHabit error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal menghapus habit", 500);
  }
};
