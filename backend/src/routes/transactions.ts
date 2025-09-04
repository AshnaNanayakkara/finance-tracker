import { Router } from "express";
import prisma from "../prismaClient";
import { authMiddleware, AuthRequest } from "../middlewares/authMiddleware";

const router = Router();

// Get all transactions
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: "desc" },
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transactions", error });
  }
});

// Add transaction
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { description, amount, type, category, date } = req.body;

    const transaction = await prisma.transaction.create({
      data: {
        description,
        amount: parseFloat(amount),
        type,
        category,
        date: new Date(date),
        userId: req.user!.id,
      },
    });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: "Failed to add transaction", error });
  }
});

export default router;
