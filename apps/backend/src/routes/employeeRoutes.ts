import { Router } from "express";
import * as EmployeeController from "../controllers/employeeController";
import {
  validateCreateEmployee,
  validateUpdateEmployee,
} from "../validations/employeeValidation";
import { requireSignIn } from "../middleware/requireSignIn";
import { requireRole, ADMIN_ROLE } from "../middleware/requireRole";

const router = Router();

// anyone can view
router.get("/", EmployeeController.getDepartments);

// any signed-in user can add
router.post("/", requireSignIn, validateCreateEmployee, EmployeeController.createEmployee);

// only administrators can edit or delete
router.put("/:id", requireRole(ADMIN_ROLE), validateUpdateEmployee, EmployeeController.updateEmployee);
router.delete("/:id", requireRole(ADMIN_ROLE), EmployeeController.deleteEmployee);

export default router;
