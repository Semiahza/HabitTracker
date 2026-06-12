// functions/habits/createHabit.js
// POST /habits — Buat habit baru
// Lambda Function Name: habit-tracker-createHabit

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

    if (!body.name) {
      return error("Nama habit wajib diisi", 400, "MISSING_NAME");
    }

    const habit = {
      userId,
      habitId: uuidv4(),
      name: body.name,
      description: body.description || "",
      color: body.color || "#7c3aed",
      iconUrl: body.iconUrl || null,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    await dynamo.send(
      new PutCommand({
        TableName: TABLES.HABITS,
        Item: habit,
      })
    );

    return success(habit, 201);
  } catch (err) {
    console.error("createHabit error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal membuat habit", 500);
  }
};
