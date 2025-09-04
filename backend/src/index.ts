import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import transactionRoutes from "./routes/transactions";
import budgetRoutes from "./routes/budgets";
import summaryRoutes from "./routes/summary";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/summary", summaryRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
