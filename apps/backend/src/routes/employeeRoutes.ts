import { Router } from "express";
import * as EmployeeController from "../controllers/employeeController";
import { validateCreateEmployee } from "../validations/employeeValidation";

const router = Router();

router.get("/", EmployeeController.getDepartments);
router.post("/", validateCreateEmployee, EmployeeController.createEmployee);

export default router;