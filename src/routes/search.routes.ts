
import { Router } from "express";
import { searchVideo } from "../controllers/search.controller";

const router = Router();

router.post("/", searchVideo);

export default router;
