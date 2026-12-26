
import express from 'express';
import chatRouter from './chat/chat.routes.js';



const mainRouter = express.Router();

// Router is like opening the door 
// api/chat
mainRouter.use('/chat',chatRouter);

//api/admin
// mainRouter.use("/admin", adminRouter);

export default mainRouter;