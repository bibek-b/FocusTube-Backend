
import { Router } from "express";
import { getTopics, updateTopic } from "../controllers/topic.controller";


const router = Router();

router.get("/", getTopics);
router.put("/:topicId", updateTopic);

export default router;
