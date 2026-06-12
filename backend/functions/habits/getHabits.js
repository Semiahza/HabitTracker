// functions/habits/getHabits.js
// GET /habits — Ambil semua habit milik user
// Lambda Function Name: habit-tracker-getHabits

import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId } from "../../shared/auth.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);

    const result = await dynamo.send(
      new QueryCommand({
        TableName: TABLES.HABITS,
        KeyConditionExpression: "userId = :uid",
        FilterExpression: "isActive = :active",
        ExpressionAttributeValues: {
          ":uid": userId,
          ":active": true,
        },
      })
    );

    return success({
      habits: result.Items || [],
      count: result.Count || 0,
    });
  } catch (err) {
    console.error("getHabits error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal mengambil habit", 500);
  }
};
