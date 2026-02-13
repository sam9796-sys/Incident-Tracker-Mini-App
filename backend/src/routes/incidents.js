import { Router } from "express";
import { body, param, query, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();

const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"];
const STATUSES = ["OPEN", "MITIGATED", "RESOLVED"];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// POST /api/incidents
router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("service").trim().notEmpty().withMessage("Service is required"),
    body("severity")
      .isIn(SEVERITIES)
      .withMessage("Severity must be SEV1, SEV2, SEV3, or SEV4"),
    body("status")
      .isIn(STATUSES)
      .withMessage("Status must be OPEN, MITIGATED, or RESOLVED"),
    body("owner").optional().trim(),
    body("summary").optional().trim(),
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { title, service, severity, status, owner, summary } = req.body;
      const incident = await prisma.incident.create({
        data: { title, service, severity, status, owner: owner || null, summary: summary || null },
      });
      res.status(201).json(incident);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create incident" });
    }
  }
);

// GET /api/incidents — pagination, filter, sort
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }).toInt(),
    query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
    query("search").optional().trim(),
    query("service").optional().trim(),
    query("severity").optional().isIn(SEVERITIES),
    query("status").optional().isIn(STATUSES),
    query("sortBy").optional().isIn(["title", "service", "severity", "status", "createdAt", "updatedAt"]),
    query("sortOrder").optional().isIn(["asc", "desc"]),
  ],
  handleValidation,
  async (req, res) => {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
      const search = (req.query.search || "").trim();
      const service = req.query.service?.trim();
      const severity = req.query.severity;
      const status = req.query.status;
      const sortBy = req.query.sortBy || "createdAt";
      const sortOrder = req.query.sortOrder || "desc";

      const where = {};
      if (search) {
        where.OR = [
          { title: { contains: search } },
          { service: { contains: search } },
          { summary: { contains: search } },
          { owner: { contains: search } },
        ];
      }
      if (service) where.service = service;
      if (severity) where.severity = severity;
      if (status) where.status = status;

      const [incidents, total] = await Promise.all([
        prisma.incident.findMany({
          where,
          orderBy: { [sortBy]: sortOrder },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.incident.count({ where }),
      ]);

      res.json({
        data: incidents,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch incidents" });
    }
  }
);

// GET /api/incidents/:id
router.get(
  "/:id",
  [param("id").isUUID().withMessage("Invalid incident id")],
  handleValidation,
  async (req, res) => {
    try {
      const incident = await prisma.incident.findUnique({
        where: { id: req.params.id },
      });
      if (!incident) return res.status(404).json({ error: "Incident not found" });
      res.json(incident);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch incident" });
    }
  }
);

// PATCH /api/incidents/:id
router.patch(
  "/:id",
  [
    param("id").isUUID().withMessage("Invalid incident id"),
    body("title").optional().trim().notEmpty(),
    body("service").optional().trim().notEmpty(),
    body("severity").optional().isIn(SEVERITIES),
    body("status").optional().isIn(STATUSES),
    body("owner").optional().trim(),
    body("summary").optional().trim(),
  ],
  handleValidation,
  async (req, res) => {
    try {
      const existing = await prisma.incident.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) return res.status(404).json({ error: "Incident not found" });

      const updates = {};
      ["title", "service", "severity", "status", "owner", "summary"].forEach((f) => {
        if (req.body[f] !== undefined) updates[f] = req.body[f] || null;
      });

      const incident = await prisma.incident.update({
        where: { id: req.params.id },
        data: updates,
      });
      res.json(incident);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update incident" });
    }
  }
);

export const incidentRoutes = router;
