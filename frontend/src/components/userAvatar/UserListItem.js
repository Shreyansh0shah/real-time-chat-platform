import { Avatar, AvatarBadge } from "@chakra-ui/avatar";
import { Box, Text } from "@chakra-ui/layout";
import { ChatState } from "../../Context/ChatProvider";

const UserListItem = ({ user, handleFunction, messageAction }) => {
  const { isUserOnline } = ChatState();
  const isOnline = isUserOnline(user._id);

  return (
    <Box
      as="button"
      type="button"
      className="result"
      onClick={handleFunction}
      cursor="pointer"
      bg="#E8E8E8"
      _hover={{
        background: "#38B2AC",
        color: "white",
      }}
      w="100%"
      d="flex"
      alignItems="center"
      color="black"
      px={3}
      py={2}
      mb={2}
      borderRadius="lg"
    >
      <Avatar
        mr={2}
        size="sm"
        cursor="pointer"
        name={user.name}
        src={
          user.pic ===
          "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"
            ? ""
            : user.pic
        }
      >
        <AvatarBadge boxSize="1em" bg={isOnline ? "green.500" : "gray.400"} />
      </Avatar>
      <Box>
        <Text>{user.name}</Text>
        <Text fontSize="xs">{user.email}</Text>
      </Box>
      {messageAction && <small>Message</small>}
    </Box>
  );
};

export default UserListItem;
