import { db } from "../db";
import { users, conversations, conversationParticipants, messages } from "../db/schema";
import { eq, and, desc, asc, sql, ilike } from "drizzle-orm";

const getUserByWallet = async (walletAddress: string) => {
  const result = await db.select().from(users).where(ilike(users.walletAddress, walletAddress)).limit(1);
  return result[0];
};

export const getOrCreateConversation = async (walletA: string, walletB: string) => {
  const userA = await getUserByWallet(walletA);
  const userB = await getUserByWallet(walletB);

  if (!userA || !userB) {
    throw new Error("One or both users not found");
  }

  const userAConvos = await db.select({ id: conversationParticipants.conversationId })
    .from(conversationParticipants)
    .where(eq(conversationParticipants.userId, userA.id));
    
  const userBConvos = await db.select({ id: conversationParticipants.conversationId })
    .from(conversationParticipants)
    .where(eq(conversationParticipants.userId, userB.id));

  const commonConvoId = userAConvos.find((a: { id: string }) => userBConvos.some((b: { id: string }) => b.id === a.id))?.id;

  if (commonConvoId) {
    return commonConvoId;
  }

  const [newConvo] = await db.insert(conversations).values({ type: 'direct' }).returning();

  await db.insert(conversationParticipants).values([
    { conversationId: newConvo.id, userId: userA.id },
    { conversationId: newConvo.id, userId: userB.id }
  ]);

  return newConvo.id;
};

export const saveMessage = async (senderWallet: string, roomId: string, encryptionData: { iv: string, ciphertext: string, tag: string }) => {
  try {
    const [wallet1, wallet2] = roomId.split('_');
    const otherWallet = wallet1 === senderWallet ? wallet2 : wallet1;

    const conversationId = await getOrCreateConversation(senderWallet, otherWallet);
    const sender = await getUserByWallet(senderWallet);

    await db.insert(messages).values({
      conversationId,
      senderId: sender.id,
      iv: encryptionData.iv,
      ciphertext: encryptionData.ciphertext,
      tag: encryptionData.tag,
    });
    console.log(`Message saved to DB for conversation ${conversationId}`);
  } catch (error) {
    console.error("Error saving message:", error);
  }
};

export const getMessages = async (roomId: string) => {
  try {
    const [wallet1, wallet2] = roomId.split('_');
    const user1 = await getUserByWallet(wallet1);
    const user2 = await getUserByWallet(wallet2);
    if (!user1 || !user2) return [];

    const conversationId = await getOrCreateConversation(wallet1, wallet2);

    const msgs = await db
      .select({
        id: messages.id,
        iv: messages.iv,
        ciphertext: messages.ciphertext,
        tag: messages.tag,
        createdAt: messages.createdAt,
        sender: users.walletAddress
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));
      
    return msgs;
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
};

export const getRecentChats = async (walletAddress: string) => {
  try {
    console.log(`Fetching recent chats for ${walletAddress}`);
    const user = await getUserByWallet(walletAddress);
    if (!user) {
        console.log(`User not found for wallet ${walletAddress}`);
        return [];
    }

    const participantRows = await db.select({
        conversationId: conversationParticipants.conversationId
    }).from(conversationParticipants).where(eq(conversationParticipants.userId, user.id));
    
    console.log(`Found ${participantRows.length} conversations for user ${user.id}`);
    
    const conversationIds = participantRows.map(r => r.conversationId);
    
    if (conversationIds.length === 0) return [];

    const recentChats = [];

    for (const convoId of conversationIds) {
        // Get other participant
        const otherParticipantRow = await db.select({
            walletAddress: users.walletAddress
        })
        .from(conversationParticipants)
        .innerJoin(users, eq(conversationParticipants.userId, users.id))
        .where(and(
            eq(conversationParticipants.conversationId, convoId),
            sql`${conversationParticipants.userId} != ${user.id}`
        ))
        .limit(1);

        const otherUserWallet = otherParticipantRow[0]?.walletAddress || walletAddress;
        console.log(`Checking conversation ${convoId}, other user: ${otherUserWallet}`);

        const latestMsg = await db.select()
            .from(messages)
            .where(eq(messages.conversationId, convoId))
            .orderBy(desc(messages.createdAt))
            .limit(1);
            
        if (latestMsg.length > 0) {
            console.log(`Found latest message for conversation ${convoId}`);
            recentChats.push({
                id: latestMsg[0].id,
                iv: latestMsg[0].iv,
                ciphertext: latestMsg[0].ciphertext,
                tag: latestMsg[0].tag,
                createdAt: latestMsg[0].createdAt,
                roomId: [walletAddress, otherUserWallet].sort().join('_'),
                otherUser: otherUserWallet
            });
        } else {
            console.log(`No messages found for conversation ${convoId}`);
        }
    }
    
    return recentChats.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

  } catch (error) {
    console.error("Error fetching recent chats:", error);
    return [];
  }
};
