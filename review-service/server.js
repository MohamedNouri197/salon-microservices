const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const mysql = require("mysql2/promise")
const Joi = require("joi")
const Eureka = require("eureka-js-client").Eureka
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rootpassword",
  database: process.env.DB_NAME || "salon_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

const pool = mysql.createPool(dbConfig)

// Eureka client configuration
const eurekaClient = new Eureka({
  instance: {
    app: "review-service",
    hostName: "localhost",
    ipAddr: "127.0.0.1",
    port: {
      $: PORT,
      "@enabled": "true",
    },
    vipAddress: "review-service",
    dataCenterInfo: {
      "@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
      name: "MyOwn",
    },
  },
  eureka: {
    host: process.env.EUREKA_HOST || "localhost",
    port: process.env.EUREKA_PORT || 8761,
    servicePath: "/eureka/apps/",
  },
})

// Validation schemas
const reviewSchema = Joi.object({
  clientId: Joi.number().integer().positive().required(),
  salonId: Joi.number().integer().positive().required(),
  serviceId: Joi.number().integer().positive().optional(),
  employeeId: Joi.number().integer().positive().optional(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().max(1000).optional(),
})

const updateReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).optional(),
  comment: Joi.string().max(1000).optional(),
})

// Routes

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "UP", service: "review-service" })
})

// Get all reviews
app.get("/reviews", async (req, res) => {
  try {
    const { salonId, clientId, rating } = req.query
    let query = `
      SELECT r.*, 
             CONCAT(u.first_name, ' ', u.last_name) as client_name,
             s.name as salon_name,
             srv.name as service_name
      FROM reviews r
      LEFT JOIN users u ON r.client_id = u.id
      LEFT JOIN salons s ON r.salon_id = s.id
      LEFT JOIN services srv ON r.service_id = srv.id
      WHERE 1=1
    `
    const params = []

    if (salonId) {
      query += " AND r.salon_id = ?"
      params.push(salonId)
    }
    if (clientId) {
      query += " AND r.client_id = ?"
      params.push(clientId)
    }
    if (rating) {
      query += " AND r.rating = ?"
      params.push(rating)
    }

    query += " ORDER BY r.created_at DESC"

    const [rows] = await pool.execute(query, params)
    res.json(rows)
  } catch (error) {
    console.error("Error fetching reviews:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get review by ID
app.get("/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params
    const [rows] = await pool.execute(
      `
      SELECT r.*, 
             CONCAT(u.first_name, ' ', u.last_name) as client_name,
             s.name as salon_name,
             srv.name as service_name
      FROM reviews r
      LEFT JOIN users u ON r.client_id = u.id
      LEFT JOIN salons s ON r.salon_id = s.id
      LEFT JOIN services srv ON r.service_id = srv.id
      WHERE r.id = ?
    `,
      [id],
    )

    if (rows.length === 0) {
      return res.status(404).json({ error: "Review not found" })
    }

    res.json(rows[0])
  } catch (error) {
    console.error("Error fetching review:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Create new review
app.post("/reviews", async (req, res) => {
  try {
    const { error, value } = reviewSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ error: error.details[0].message })
    }

    const { clientId, salonId, serviceId, employeeId, rating, comment } = value

    const [result] = await pool.execute(
      "INSERT INTO reviews (client_id, salon_id, service_id, employee_id, rating, comment) VALUES (?, ?, ?, ?, ?, ?)",
      [clientId, salonId, serviceId || null, employeeId || null, rating, comment || null],
    )

    const [newReview] = await pool.execute(
      `
      SELECT r.*, 
             CONCAT(u.first_name, ' ', u.last_name) as client_name,
             s.name as salon_name,
             srv.name as service_name
      FROM reviews r
      LEFT JOIN users u ON r.client_id = u.id
      LEFT JOIN salons s ON r.salon_id = s.id
      LEFT JOIN services srv ON r.service_id = srv.id
      WHERE r.id = ?
    `,
      [result.insertId],
    )

    res.status(201).json(newReview[0])
  } catch (error) {
    console.error("Error creating review:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Update review
app.put("/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params
    const { error, value } = updateReviewSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ error: error.details[0].message })
    }

    const { rating, comment } = value
    const updates = []
    const params = []

    if (rating !== undefined) {
      updates.push("rating = ?")
      params.push(rating)
    }
    if (comment !== undefined) {
      updates.push("comment = ?")
      params.push(comment)
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" })
    }

    updates.push("updated_at = CURRENT_TIMESTAMP")
    params.push(id)

    const [result] = await pool.execute(`UPDATE reviews SET ${updates.join(", ")} WHERE id = ?`, params)

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Review not found" })
    }

    const [updatedReview] = await pool.execute(
      `
      SELECT r.*, 
             CONCAT(u.first_name, ' ', u.last_name) as client_name,
             s.name as salon_name,
             srv.name as service_name
      FROM reviews r
      LEFT JOIN users u ON r.client_id = u.id
      LEFT JOIN salons s ON r.salon_id = s.id
      LEFT JOIN services srv ON r.service_id = srv.id
      WHERE r.id = ?
    `,
      [id],
    )

    res.json(updatedReview[0])
  } catch (error) {
    console.error("Error updating review:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Delete review
app.delete("/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params
    const [result] = await pool.execute("DELETE FROM reviews WHERE id = ?", [id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Review not found" })
    }

    res.status(204).send()
  } catch (error) {
    console.error("Error deleting review:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get salon statistics
app.get("/reviews/salon/:salonId/stats", async (req, res) => {
  try {
    const { salonId } = req.params

    const [stats] = await pool.execute(
      `
      SELECT 
        COUNT(*) as total_reviews,
        AVG(rating) as average_rating,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_stars,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_stars,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_stars,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_stars,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
      FROM reviews 
      WHERE salon_id = ?
    `,
      [salonId],
    )

    res.json(stats[0])
  } catch (error) {
    console.error("Error fetching salon stats:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: "Something went wrong!" })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" })
})

// Start server
app.listen(PORT, () => {
  console.log(`Review Service running on port ${PORT}`)

  // Register with Eureka
  eurekaClient.start((error) => {
    if (error) {
      console.error("Error starting Eureka client:", error)
    } else {
      console.log("Review Service registered with Eureka")
    }
  })
})

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down Review Service...")
  eurekaClient.stop(() => {
    process.exit(0)
  })
})

module.exports = app
