package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"strconv"

	authpkg "github.com/GCET-Open-Source-Foundation/auth"
	"github.com/gin-contrib/sessions"
	"github.com/gin-contrib/sessions/cookie"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

var auth *authpkg.Auth

func main() {
	/* Load env FIRST */
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	/* Production flag */
	production := os.Getenv("PRODUCTION") == "true"

	/* Read env */
	portStr := os.Getenv("PORT")
	portInt, err := strconv.Atoi(portStr)
	if err != nil {
		log.Fatal("Invalid PORT")
	}

	dbUser := os.Getenv("DB_USER")
	dbPass := os.Getenv("DB_PASS")
	dbName := os.Getenv("DB_NAME")
	host := os.Getenv("DB_HOST")

	/* Init auth */
	auth, err = authpkg.Init(
		context.Background(),
		uint16(portInt),
		dbUser,
		dbPass,
		dbName,
		host,
	)
	if err != nil {
		log.Fatal(err)
	}

	smtpHost := os.Getenv("SMTP_HOST")
	smtpPort := os.Getenv("SMTP_PORT")
	smtpUser := os.Getenv("SMTP_USER")
	smtpPass := os.Getenv("SMTP_PASS")
	if err := auth.SMTP_init(smtpUser, smtpPass, smtpHost, smtpPort); err != nil {
		log.Fatal("SMTP init failed: ", err)
	}

	// Create forms tables
	_, err = auth.Conn.Exec(context.Background(), `
		CREATE TABLE IF NOT EXISTS forms (
			id SERIAL PRIMARY KEY,
			title VARCHAR(255) NOT NULL,
			description TEXT NOT NULL,
			fields JSONB DEFAULT '[]'::jsonb,
			created_by VARCHAR(255) NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);
		ALTER TABLE forms ADD COLUMN IF NOT EXISTS fields JSONB DEFAULT '[]'::jsonb;

		CREATE TABLE IF NOT EXISTS form_assignments (
			id SERIAL PRIMARY KEY,
			form_id INT REFERENCES forms(id) ON DELETE CASCADE,
			faculty_email VARCHAR(255) NOT NULL,
			status VARCHAR(50) DEFAULT 'Pending',
			responses JSONB DEFAULT '{}'::jsonb,
			assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			completed_at TIMESTAMP
		);
		ALTER TABLE form_assignments ADD COLUMN IF NOT EXISTS responses JSONB DEFAULT '{}'::jsonb;
	`)
	if err != nil {
		log.Println("Error creating forms tables:", err)
	}

	/* Gin setup */
	if production {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()

	/* Session setup */
	secret := os.Getenv("SESSION_SECRET")
	if secret == "" {
		log.Fatal("SESSION_SECRET missing")
	}

	store := cookie.NewStore([]byte(secret))
	store.Options(sessions.Options{
		Path:     "/",
		MaxAge:   7776000,
		HttpOnly: true,
		Secure:   production,
		SameSite: http.SameSiteLaxMode,
	})

	r.Use(sessions.Sessions("mysession", store))
	register_routes(r)
	/* Routes */
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	/* Start server */
	r.Run(":8080")
}
