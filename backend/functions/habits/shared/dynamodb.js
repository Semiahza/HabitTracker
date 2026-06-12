// shared/dynamodb.js
// DynamoDB Document Client — dipakai oleh semua Lambda functions

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });

export const dynamo = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
});

// Table names
export const TABLES = {
  HABITS: "HabitTracker-Habits",
  CHECKINS: "HabitTracker-CheckIns",
  TASKS: "HabitTracker-Tasks",
};
