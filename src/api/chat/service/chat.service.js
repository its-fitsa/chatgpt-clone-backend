// import React from 'react'
import db from "./../../../../db/db.config.js";
import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

//Validating limit
export const getRecentConversationRows = async (limit = 5) => {
  const normalizedLimit = Number.parseInt(limit, 10);
  const safeLimit =
    Number.isNaN(normalizedLimit) || normalizedLimit <= 0
      ? 20
      : normalizedLimit;

  const [rows] = await db.execute(
    `SELECT id, role, content, created_at FROM conversations ORDER BY id DESC LIMIT ${safeLimit}`,
  );
  return rows.reverse();
};

const generateAssistantAnswer = async ({ historyRows, question }) => {
  const formattedHistory = historyRows.map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [{ text: row.content }],
  }));


  // create a chat session with the privous history
  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {
      maxOutputTokens: 1024,
      systemInstruction: `You are a senior full-stack developer.Explain programming concepts with practical examples.`,
    },

    history: formattedHistory,
  });

  const result = await chat.sendMessage({ message: question });
  console.log(result.usageMetadata.totalTokenCount);

  return {
    text: result.text,
    totalTokens: result.usageMetadata.totalTokenCount,
  };
};

const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    "SELECT id, role, content , token_count, created_at FROM conversations WHERE id =? LIMIT 1",
    [messageId],
  );
  if (rows.length===0) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: Number(rows[0].token_count || 0),
    createAt: rows[0].created_at,
  };
};

export async function createConversationServices(question) {
  try {
    //validation
    if (typeof question !== "string" || !question.trim()) {
      const error = new Error("Question is required");
      error.status = 400;
      throw error;
    }

    //Get recent conversation
    const historyRows = await getRecentConversationRows(5);

    // insert new conversation/question in th db get the ID 
    const [result] = await db.execute(
      `INSERT INTO conversations (content,role) VALUES (?,"user")`,
      [question],
    );


    //ask.give questions
    const { text, totalTokens } = await generateAssistantAnswer({
      historyRows,
      question,
    });


      //Insert assistant answer to database
    const [createAssistantMessageResult] = await db.execute(
      `INSERT INTO conversations (role,content,token_count) VALUES (?,?,?)`,
      ["assistant", text, totalTokens],
    );

    const userConversation = await getMessageById(result.insertId);
    const assistantConversation = await getMessageById(
      createAssistantMessageResult.insertId,
    );

    // assistant answers back
    return {
      // historyRows,
      userConversation,
      assistantConversation,
      // assistantAnswer:text,
      // totalTokens
    };
  } catch (error) {
    throw error;
  }
}

export default createConversationServices;
