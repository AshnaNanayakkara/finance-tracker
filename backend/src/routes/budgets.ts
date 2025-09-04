import { Router } from "express";
import prisma from "../prismaClient";
import { authMiddleware, AuthRequest } from "../middlewares/authMiddleware";

const router = Router();

// Get all budgets
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.id },
    });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch budgets", err });
  }
});

// Add budget
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { category, limit, period } = req.body;

    const budget = await prisma.budget.create({
      data: {
        category,
        limit: parseFloat(limit),
        period,
        userId: req.user!.id,
      },
    });

    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: "Failed to add budget", err });
  }
});

export default router;
