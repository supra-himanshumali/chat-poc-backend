import { searchUsersService } from "../../services/userService";

export const searchUsers = async (req: any, res: any) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const searchResult = await searchUsersService(query);

    return res.status(200).json({ users: searchResult });
  } catch (error) {
    console.error("Error searching users:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
