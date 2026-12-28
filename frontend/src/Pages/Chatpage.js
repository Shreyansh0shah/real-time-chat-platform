import { useState } from "react";
import { Avatar } from "@chakra-ui/react";
import Chatbox from "../components/Chatbox";
import MyChats from "../components/MyChats";
import { ChatState } from "../Context/ChatProvider";
import { getSenderFull } from "../config/ChatLogics";

export default function Chatpage() {
  const [fetchAgain, setFetchAgain] = useState(false);
  const { user, selectedChat, isUserOnline } = ChatState();
  if (!user) return null;
  const person =
    selectedChat &&
    !selectedChat.isGroupChat &&
    getSenderFull(user, selectedChat.users);
  return (
    <main className="workspace">
      <MyChats fetchAgain={fetchAgain} />
      <Chatbox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
      {person && (
        <aside className="person">
          <Avatar
            size="xl"
            name={person.name}
            src={person.pic?.includes("anonymous-avatar") ? "" : person.pic}
          />
          <h2>{person.name}</h2>
          <small>{isUserOnline(person._id) ? "Online" : "Offline"}</small>
          {person.email && (
            <div>
              <small>EMAIL</small>
              <br />
              {person.email}
            </div>
          )}
        </aside>
      )}
    </main>
  );
}
