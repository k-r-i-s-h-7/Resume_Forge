import { useState } from "react";

const Resumechat = () => {
  const [messages, setMessages] = useState<string[]>([]);

  const sendMessage = (text: string) => {
    setMessages([...messages, text]); 
  };

  return (
    <div>
      <div>
        {messages.map((msg, i) => (
          <p key={i}>{msg}</p>
        ))}
      </div>
      <button onClick={() => sendMessage("Hello!")}>Send "Hello"</button>
    </div>
  );
};
export default Resumechat