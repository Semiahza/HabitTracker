// functions/habits/getHabitHistory.js
// GET /habits/{habitId}/history — Ambil history check-in untuk suatu habit
// Lambda Function Name: habit-tracker-getHabitHistory

import { QueryCommand } from "@aws-sdk/lib-dynamodb";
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

    // Query semua check-in untuk habit ini
    // checkInId format: "{habitId}#{date}", jadi kita query by prefix
    const result = await dynamo.send(
      new QueryCommand({
        TableName: TABLES.CHECKINS,
        KeyConditionExpression:
          "userId = :uid AND begins_with(checkInId, :prefix)",
        ExpressionAttributeValues: {
          ":uid": userId,
          ":prefix": `${habitId}#`,
        },
        ScanIndexForward: false, // Descending (terbaru dulu)
        Limit: 90, // Max 90 hari history
      })
    );

    const checkIns = (result.Items || []).map((item) => ({
      date: item.date,
      streak: item.streak,
      timestamp: item.timestamp,
    }));

    // Hitung current streak (dari check-in paling baru)
    const currentStreak = checkIns.length > 0 ? checkIns[0].streak : 0;

    return success({
      habitId,
      currentStreak,
      checkIns,
      totalDays: checkIns.length,
    });
  } catch (err) {
    console.error("getHabitHistory error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal mengambil history habit", 500);
  }
};
