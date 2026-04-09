import { Router, Request, Response } from 'express';
import { MachineController } from '../controllers/machineController';
import { tokenMiddleware } from '../middlewares/tokenMiddleware';

export class MachineRouter {
    private router: Router;
    private machineController: MachineController;

    constructor() {
        this.router = Router();
        this.machineController = new MachineController();
        this.initializeRoutes();
    }

    private initializeRoutes() {
        /**
         * @swagger
         * /machine/machines:
         *   get:
         *     summary: Get all machines for factory
         *     tags: [Machines]
         *     security:
         *       - bearerAuth: []
         *     responses:
         *       200:
         *         description: List of machines for the factory
         *       401:
         *         description: Unauthorized - Token required
         *       404:
         *         description: No machines found for factory
         */
        this.router.get('/machines', tokenMiddleware, async (req: Request, res: Response) => {
            await this.machineController.getMachinesByFactory(req, res);
        });

        /**
         * @swagger
         * /machine/machines/{id}:
         *   get:
         *     summary: Get a specific machine by ID
         *     tags: [Machines]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Machine ID
         *     responses:
         *       200:
         *         description: Machine found
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 success:
         *                   type: boolean
         *                 data:
         *                   type: object
         *                   properties:
         *                     id:
         *                       type: integer
         *                     name:
         *                       type: string
         *                     speed:
         *                       type: number
         *                     createDate:
         *                       type: string
         *                       format: date-time
         *                 message:
         *                   type: string
         *       401:
         *         description: Unauthorized - Token required
         *       404:
         *         description: Machine not found
         */
        this.router.get('/machines/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.machineController.getMachineById(req, res);
        });

        /**
         * @swagger
         * /machine/machines:
         *   post:
         *     summary: Create a new machine
         *     tags: [Machines]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - name
         *               - speed
         *             properties:
         *               name:
         *                 type: string
         *                 description: Machine name
         *               speed:
         *                 type: number
         *                 description: Machine speed
         *     responses:
         *       200:
         *         description: Machine created successfully
         *       401:
         *         description: Unauthorized - Token required
         *       400:
         *         description: Invalid input data
         */
        this.router.post('/machines', tokenMiddleware, async (req: Request, res: Response) => {
            await this.machineController.createMachine(req, res);
        });

        /**
         * @swagger
         * /machine/machines/{id}:
         *   put:
         *     summary: Update a machine
         *     tags: [Machines]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Machine ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               name:
         *                 type: string
         *                 description: Machine name
         *               speed:
         *                 type: number
         *                 description: Machine speed
         *     responses:
         *       200:
         *         description: Machine updated successfully
         *       401:
         *         description: Unauthorized - Token required
         *       404:
         *         description: Machine not found
         */
        this.router.put('/machines/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.machineController.updateMachine(req, res);
        });

        /**
         * @swagger
         * /machine/machines/{id}:
         *   delete:
         *     summary: Delete a machine
         *     tags: [Machines]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Machine ID
         *     responses:
         *       200:
         *         description: Machine deleted successfully
         *       401:
         *         description: Unauthorized - Token required
         *       404:
         *         description: Machine not found
         */
        this.router.delete('/machines/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.machineController.deleteMachine(req, res);
        });
    }

    public getRouter(): Router {
        return this.router;
    }
}