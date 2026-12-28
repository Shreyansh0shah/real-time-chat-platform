import { useState, useEffect } from "react";
import { useHistory } from "react-router";
import { ChatIcon } from "@chakra-ui/icons";
import Login from "../components/Authentication/Login";
import Signup from "../components/Authentication/Signup";

export default function Homepage() {
  const history = useHistory();
  const [signup, toggle] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("userInfo")) history.push("/chats");
  }, [history]);
  return (
    <main className="welcome">
      <div className="sample first" aria-hidden="true">
        <span>Are you free for a call?</span>
        <span>Give me five minutes</span>
      </div>
      <section>
        <strong className="brand">
          <ChatIcon />
          Real Time Chat
        </strong>
        <div className="auth">
          <h1>{signup ? "Create account" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Sign up to start chatting."
              : "Sign in to pick up your conversations."}
          </p>
          <div className="switch">
            {["Login", "Sign Up"].map((label, i) => (
              <button
                key={label}
                aria-pressed={signup === !!i}
                onClick={() => toggle(!!i)}
              >
                {label}
              </button>
            ))}
          </div>
          {signup ? <Signup /> : <Login />}
        </div>
      </section>
      <div className="sample last" aria-hidden="true">
        <span>Sent you the file</span>
        <span>Got it, thanks</span>
      </div>
    </main>
  );
}
