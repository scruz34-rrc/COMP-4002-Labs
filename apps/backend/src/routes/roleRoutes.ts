import { Router } from "express";
import * as RoleController from "../controllers/roleController";
import { validateCreateRole } from "../validations/roleValidation";
import { requireSignedIn } from "../middleware/requireSignIn";

const router = Router();

router.get("/", RoleController.getRoles);
router.post("/", validateCreateRole, RoleController.createRole);
router.post("/", requireSignedIn, validateCreateRole, RoleController.createRole);

export default router;