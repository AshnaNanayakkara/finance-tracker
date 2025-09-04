import { Router } from "express";
import prisma from "../prismaClient";
import { authMiddleware, AuthRequest } from "../middlewares/authMiddleware";

const router = Router();

router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    const income = await prisma.transaction.aggregate({
      where: { userId, type: "income" },
      _sum: { amount: true },
    });

    const expenses = await prisma.transaction.aggregate({
      where: { userId, type: "expense" },
      _sum: { amount: true },
    });

    res.json({
      totalIncome: income._sum.amount || 0,
      totalExpenses: expenses._sum.amount || 0,
      balance: (income._sum.amount || 0) - (expenses._sum.amount || 0),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch summary", err });
  }
});

export default router;
