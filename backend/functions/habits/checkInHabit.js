// functions/habits/checkInHabit.js
// POST /habits/{habitId}/checkin — Check-in habit hari ini & hitung streak
// Lambda Function Name: habit-tracker-checkInHabit

import { PutCommand, QueryCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo, TABLES } from "../../shared/dynamodb.js";
import { success, error, cors } from "../../shared/response.js";
import { getUserId } from "../../shared/auth.js";

const getToday = () => new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
const getYesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
};

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const habitId = event.pathParameters?.habitId;

    if (!habitId) {
      return error("habitId diperlukan", 400, "MISSING_HABIT_ID");
    }

    const today = getToday();
    const checkInId = `${habitId}#${today}`;

    // Pastikan habit milik user
    const habitResult = await dynamo.send(
      new GetCommand({
        TableName: TABLES.HABITS,
        Key: { userId, habitId },
      })
    );

    if (!habitResult.Item || !habitResult.Item.isActive) {
      return error("Habit tidak ditemukan", 404, "NOT_FOUND");
    }

    // Cek apakah sudah check-in hari ini
    const existingResult = await dynamo.send(
      new GetCommand({
        TableName: TABLES.CHECKINS,
        Key: { userId, checkInId },
      })
    );

    if (existingResult.Item) {
      return error(
        "Sudah check-in hari ini untuk habit ini",
        409,
        "ALREADY_CHECKED_IN"
      );
    }

    // Hitung streak: cek apakah kemarin juga check-in
    const yesterdayId = `${habitId}#${getYesterday()}`;
    const yesterdayResult = await dynamo.send(
      new GetCommand({
        TableName: TABLES.CHECKINS,
        Key: { userId, checkInId: yesterdayId },
      })
    );

    const streak = yesterdayResult.Item ? yesterdayResult.Item.streak + 1 : 1;

    // Simpan check-in
    const checkIn = {
      userId,
      checkInId,
      habitId,
      date: today,
      streak,
      timestamp: new Date().toISOString(),
    };

    await dynamo.send(
      new PutCommand({
        TableName: TABLES.CHECKINS,
        Item: checkIn,
      })
    );

    return success({
      habitId,
      date: today,
      streak,
      message: `Check-in berhasil! Streak: ${streak} hari 🔥`,
    });
  } catch (err) {
    console.error("checkInHabit error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal check-in habit", 500);
  }
};
