import SideDrawer from "./miscellaneous/SideDrawer";
import { AddIcon, SearchIcon } from "@chakra-ui/icons";
import { Avatar } from "@chakra-ui/avatar";
import { Box, Flex, Stack } from "@chakra-ui/layout";
import { useToast } from "@chakra-ui/toast";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import {
  formatChatTimestamp,
  getSender,
  getSenderFull,
} from "../config/ChatLogics";
import ChatLoading from "./ChatLoading";
import GroupChatModal from "./miscellaneous/GroupChatModal";
import {
  Badge,
  Button,
  Input,
  InputGroup,
  InputLeftElement,
  useColorModeValue,
} from "@chakra-ui/react";
import { ChatState } from "../Context/ChatProvider";

const MyChats = ({ fetchAgain }) => {
  const [loggedUser, setLoggedUser] = useState();
  const [searchQuery, setSearchQuery] = useState("");
  const [chatFilter, setChatFilter] = useState("All");

  const {
    selectedChat,
    setSelectedChat,
    user,
    chats,
    setChats,
    unreadCounts,
    setUnreadCounts,
  } = ChatState();
  const bg = useColorModeValue("white", "slate.900");
  const cardBg = useColorModeValue("slate.50", "slate.800");

  const borderColor = useColorModeValue("gray.200", "gray.700");
  const filteredChats = useMemo(() => {
    if (!chats) return [];
    return chats
      .filter((chat) => {
        if (chatFilter === "Unread") {
          return (unreadCounts?.[chat._id] || 0) > 0;
        }
        if (chatFilter === "Groups") {
          return chat.isGroupChat;
        }
        return true;
      })
      .filter((chat) => {
        const chatName = chat.isGroupChat
          ? chat.chatName
          : getSender(loggedUser, chat.users);
        return chatName?.toLowerCase().includes(searchQuery.toLowerCase());
      });
  }, [chats, chatFilter, searchQuery, loggedUser, unreadCounts]);

  const toast = useToast();

  const fetchChats = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get("/api/chat", config);
      setChats(data);
    } catch (error) {
      toast({
        title: "Error Occured!",
        description: "Failed to Load the chats",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "bottom-left",
      });
    }
  };

  useEffect(() => {
    setLoggedUser(JSON.parse(localStorage.getItem("userInfo")));
    fetchChats();
    // eslint-disable-next-line
  }, [fetchAgain]);

  return (
    <Box
      display={{ base: selectedChat ? "none" : "flex", md: "flex" }}
      flexDir="column"
      alignItems="stretch"
      p={4}
      bg={bg}
      w={{ base: "100%", md: "31%" }}
      borderRadius="2xl"
      borderWidth="1px"
      borderColor={borderColor}
      shadow="sm"
    >
      <Box pb={4}>
        <div className="tools">
          <h1>Messages</h1>
          <SideDrawer />
          <GroupChatModal>
            <Button aria-label="New group" title="New group" className="lime">
              <AddIcon />
            </Button>
          </GroupChatModal>
        </div>
        <InputGroup>
          <InputLeftElement
            pointerEvents="none"
            children={<SearchIcon color="gray.400" />}
          />
          <Input
            variant="filled"
            bg={cardBg}
            placeholder="Search chats"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            focusBorderColor="teal.400"
          />
        </InputGroup>

        <Flex gap={2} wrap="wrap">
          {["All", "Unread", "Groups"].map((filter) => (
            <Button
              key={filter}
              aria-pressed={filter === chatFilter}
              className="filter"
              size="sm"
              variant={chatFilter === filter ? "solid" : "outline"}
              colorScheme={chatFilter === filter ? "teal" : "gray"}
              onClick={() => setChatFilter(filter)}
            >
              {filter}
            </Button>
          ))}
        </Flex>
      </Box>

      <Box
        flex="1"
        p={0}
        bg="transparent"
        w="100%"
        borderRadius="2xl"
        overflowY="auto"
      >
        {chats ? (
          <Stack spacing={1}>
            {filteredChats.map((chat, index) => {
              const chatId = chat?._id ?? `chat-${index}`;
              const isSelected = selectedChat?._id === chat?._id;
              const latestContent = chat?.latestMessage?.content?.trim();
              const latestMessageText = latestContent
                ? latestContent.length > 50
                  ? `${latestContent.substring(0, 50)}...`
                  : latestContent
                : "No messages yet";
              const latestTimestamp = chat?.latestMessage?.createdAt;
              const otherUser = !chat?.isGroupChat
                ? getSenderFull(user, chat?.users)
                : null;
              const unreadCount = unreadCounts?.[chat?._id] || 0;

              return (
                <Box
                  key={chatId}
                  onClick={() => {
                    setSelectedChat(chat);
                    setUnreadCounts((prev) => ({
                      ...prev,
                      [chat?._id]: 0,
                    }));
                  }}
                  as="button"
                  className="thread"
                  aria-pressed={isSelected}
                >
                  <Avatar
                    name={otherUser?.name || chat.chatName}
                    bg={["#773bee", "#cbf36b", "#ff7185", "#38bdf8"][index % 4]}
                    color={index % 4 === 0 ? "white" : "black"}
                    src={
                      otherUser?.pic?.includes("anonymous-avatar")
                        ? ""
                        : otherUser?.pic
                    }
                  />
                  <div>
                    <b>{chat.isGroupChat ? chat.chatName : otherUser?.name}</b>
                    <small>
                      {latestContent && chat.latestMessage.sender?.name
                        ? chat.latestMessage.sender.name + ": "
                        : ""}
                      {latestMessageText}
                    </small>
                  </div>
                  <div>
                    <small>{formatChatTimestamp(latestTimestamp)}</small>
                    {unreadCount > 0 && (
                      <Badge rounded="full" bg="#cbf36b">
                        {unreadCount}
                      </Badge>
                    )}
                  </div>
                </Box>
              );
            })}
          </Stack>
        ) : (
          <ChatLoading />
        )}
      </Box>
    </Box>
  );
};

export default MyChats;
