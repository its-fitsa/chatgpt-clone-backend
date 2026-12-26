import { useEffect, useState , useRef} from "react";
import "./App.css";
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import ChatHeader from "./components/ChatHeader/ChatHeader.jsx";
import MessageList from "./components/MessageList/MessageList.jsx";
import axios from "axios";
import ChatInput from "./components/ChatInput/ChatInput.jsx";

function App() {
  const messagesEndRef = useRef(null);
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchConversations() {
    try {
      const { data } = await axios.get(
        // "http://localhost:7000/api/chat/conversations",
        "https://chatgpt.be.fitsumhiruy.com/api/chat/conversations",
      );
      setConversations(data.data);
    } catch (error) {
      console.log(error.message);
    }
    // console.log(data);
  }

  async function handleSubmit(question) {
    // e.preventDefault();
    if (!question.trim() || isLoading) {
      return;
    }
    const tempQuestion = {
      id: Date.now(),
      content: question.trim(),
      role: "user",
    };

    setConversations((prev) => [...prev, tempQuestion]);

    try {
      setIsLoading(true);
      const { data } = await axios.post(
        // "http://localhost:7000/api/chat/conversations",
        "https://chatgpt.be.fitsumhiruy.com/api/chat/conversations",
        {
          question: question.trim(),
        },
      );
      setConversations(prev =>[...prev,data?.data?.assistantConversation]);
      // console.log(data.data);
    } catch (error) {
      console.log(error.message);
    } finally {

      setIsLoading(false);
    }
  }

  useEffect(()=>{
    fetchConversations();

  },[]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({behavior:'smooth'});
  }, [conversations,isLoading]);

  return (
    <>
      <div className="app">
        {/* {sidebar} */}
        <Sidebar />
        <main className="main-content">
          {/* {chatHeader} */}
          <ChatHeader />
          {/* {messageList} */}
          <MessageList
            messagesEndRef={messagesEndRef}
            isLoading={isLoading}
            conversations={conversations}
          />

          {/* {chatInput} */}
          <ChatInput isLoading={isLoading} handleSendMessage={handleSubmit} />
        </main>
      </div>
    </>
  );
}

export default App;
