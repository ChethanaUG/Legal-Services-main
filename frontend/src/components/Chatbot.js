import React, { useState, useEffect, useRef } from "react";
import "./Chatbot.css";

const ruleBasedResponses = {
  greeting: {
    text: "Hello! Welcome to the Legal Marketplace. How can I assist you today?",
    options: [
      { label: "Find a Service", next: "findService" },
      { label: "How to Book?", next: "howToBook" },
      { label: "FAQs", next: "faqs" }
    ]
  },
  findService: {
    text: "Great! Tell me a bit about what you need help with.",
    options: [
      { label: "Starting a Business", next: "startup" },
      { label: "Property/Land", next: "property" },
      { label: "Family issues", next: "family" },
      { label: "Back", next: "greeting" }
    ]
  },
  howToBook: {
    text: "Booking is simple! \n1. Go to 'Start Service Request'.\n2. Select your category.\n3. Choose your lawyer and a time slot.\n4. Complete the payment. \nWould you like to go to the listings now?",
    options: [
      { label: "Back", next: "greeting" }
    ]
  },
  faqs: {
    text: "Here are some frequently asked questions:",
    options: [
      { label: "Are lawyers verified?", next: "verified" },
      { label: "Refund policy", next: "refund" },
      { label: "Back", next: "greeting" }
    ]
  },
  startup: {
    text: "For starting a business, I recommend 'Startup Compliance' or 'Contract Drafting'. You can find these in our listings.",
    options: [{ label: "Start Over", next: "greeting" }]
  },
  property: {
    text: "For property issues, 'Property Agreement Review' is your best choice.",
    options: [{ label: "Start Over", next: "greeting" }]
  },
  family: {
    text: "You can consult our experts under 'Family & Divorce Consultation'.",
    options: [{ label: "Start Over", next: "greeting" }]
  },
  verified: {
    text: "Yes! All lawyers undergo a strict verification process where admin checks their Bar Council ID.",
    options: [{ label: "Back to FAQs", next: "faqs" }]
  },
  refund: {
    text: "Refunds are applicable only if the lawyer cancels the consultation. Otherwise, our fees are non-refundable.",
    options: [{ label: "Back to FAQs", next: "faqs" }]
  },
  fallback: {
    text: "I'm a simple bot and didn't understand that. You can click one of the options below.",
    options: [{ label: "Start Over", next: "greeting" }]
  }
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Send initial greeting
      setMessages([{ sender: "bot", ...ruleBasedResponses.greeting }]);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleOptionClick = (option) => {
    // Add user's selection to chat
    setMessages((prev) => [...prev, { sender: "user", text: option.label }]);

    // Determine bot's response
    const nextResponse = ruleBasedResponses[option.next] || ruleBasedResponses.fallback;

    // Simulate small delay
    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: "bot", ...nextResponse }]);
    }, 500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: inputValue }]);
    
    // Simulate fallback for text inputs since it's button-based mostly
    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: "bot", ...ruleBasedResponses.fallback }]);
    }, 500);

    setInputValue("");
  };

  return (
    <div className="chatbot-container">
      {!isOpen && (
        <button className="chatbot-toggle-btn" onClick={() => setIsOpen(true)}>
          💬
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h3>🤖 Legal Assist</h3>
            <button className="chatbot-close-btn" onClick={() => setIsOpen(false)}>✖</button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chatbot-message ${msg.sender}`}>
                <p style={{ whiteSpace: "pre-line", margin: 0 }}>{msg.text}</p>
                {msg.sender === "bot" && msg.options && (
                  <div className="chatbot-options">
                    {msg.options.map((opt, i) => (
                      <button
                        key={i}
                        className="chatbot-option-btn"
                        onClick={() => handleOptionClick(opt)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="chatbot-input-area" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Type or select an option..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit">➤</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
