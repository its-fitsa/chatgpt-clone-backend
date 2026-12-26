
import { createConversationServices,getRecentConversationRows } from "../service/chat.service.js";

// import { Result } from './../../../../node_modules/@google/genai/dist/genai.d';


// async function main() {
//   const response = await geminiClient.models.generateContent({
//     model: GEMINI_MODEL,
//     contents: "Explain how AI works in a few words and how express js framework works in a few words",
//   });
//   console.log(response.text);
// }

// main();

export async function createConversationController(req, res) {
  try {
    // console.log("STEP 1: Controller reached");
    // throw new Error('create conversation api error');
    // console.log("method", req.method);
    // console.log("URL:", req.originalUrl);
    //  console.log("Request body",req.body);

    const { question } = req.body || {};

    const result = await createConversationServices(question);
    res.status(201).json({
      success: true,
      message: "Conversation posted successfully.",
      data: result,
    });
  } catch (error) {
    // throw error;
    console.error("CONTROLLER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create conversation.",
      error: error.message,
    });
  }
}
//   res.send("create conversation api");

export async function getConversationsController(req, res) {
  try {
    const result = await getRecentConversationRows(100);
    res.status(200).json({
        success: true,
        message: 'Conversation fetched successfully.',
        data: result,
    });
  } catch (error) {
    throw error;
  }

}
