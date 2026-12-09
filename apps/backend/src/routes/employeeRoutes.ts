import { Router } from "express";
import * as EmployeeController from "../controllers/employeeController";
import { validateCreateEmployee } from "../validations/employeeValidation";
import { requireSignedIn } from "../middleware/requireSignIn";

const router = Router();

router.get("/", EmployeeController.getDepartments);
router.post("/", validateCreateEmployee, EmployeeController.createEmployee);
router.post("/", requireSignedIn, validateCreateEmployee, EmployeeController.createEmployee);

export default router;