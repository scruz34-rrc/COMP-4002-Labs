import { Router } from "express";
import * as RoleController from "../controllers/roleController";
import { validateCreateRole } from "../validations/roleValidation";
import { requireSignIn } from "../middleware/requireSignIn";

const router = Router();

router.get("/", RoleController.getRoles);
router.post("/", validateCreateRole, RoleController.createRole);
router.post("/", requireSignIn, validateCreateRole, RoleController.createRole);

export default router;