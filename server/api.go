package main

import (
	"bufio"
	"encoding/json"
	"os"
	"strings"
	"time"

	"github.com/gin-contrib/sessions"
	"github.com/gin-gonic/gin"
)

func validateEmail(targetEmail string) (bool, error) {
	file, err := os.Open("./allowed_emails.txt")
	if err != nil {
		return false, err
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)

	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if strings.EqualFold(line, targetEmail) {
			return true, nil
		}
	}

	if err := scanner.Err(); err != nil {
		return false, err
	}

	return false, nil
}

func send_otp(c *gin.Context) {
	var body map[string]string
	if err := c.BindJSON(&body); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	email := body["email"]

	ok, err := validateEmail(email)
	if err != nil {
		c.JSON(500, gin.H{"error": "Server error"})
		return
	}

	if !ok {
		c.JSON(403, gin.H{"error": "We are sorry, we currently only accept CSE faculty."})
		return
	}

	auth.SendOTP(email)

	c.JSON(200, gin.H{
		"email": email,
	})
}

func login_user(c *gin.Context) {
	type Request struct {
		Email string `json:"email"`
		OTP   string `json:"otp"`
	}

	var body Request

	if err := c.BindJSON(&body); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	if body.Email == "" || body.OTP == "" {
		c.JSON(400, gin.H{"error": "Email and OTP required"})
		return
	}

	valid := auth.VerifyOTP(body.Email, body.OTP)

	if !valid {
		c.JSON(401, gin.H{"error": "Invalid OTP"})
		return
	}

	session := sessions.Default(c)
	session.Set("email", body.Email)
	
	role := "faculty" // Default
	data, err := os.ReadFile("roles.json")
	if err == nil {
		var roles map[string]string
		if json.Unmarshal(data, &roles) == nil {
			if r, exists := roles[body.Email]; exists {
				role = r
			}
		}
	}
	
	session.Set("role", role)
	session.Save()

	c.JSON(200, gin.H{
		"message": "Login successful",
		"email":   body.Email,
	})
}

func getuser(c *gin.Context) {
	session := sessions.Default(c)
	email := session.Get("email")
	role := session.Get("role")

	if email == nil {
		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	c.JSON(200, gin.H{
		"email": email,
		"role":  role,
	})
}

func issudo(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	if role == "hod" {
		c.JSON(200, gin.H{"status": "ok"})
	} else {
		c.JSON(403, gin.H{"error": "Forbidden"})
	}
}

func isadmin(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	if role == "hod" || role == "lead" {
		c.JSON(200, gin.H{"status": "ok"})
	} else {
		c.JSON(403, gin.H{"error": "Forbidden"})
	}
}

func logout(c *gin.Context) {
	session := sessions.Default(c)
	session.Clear()
	session.Save()
	c.JSON(200, gin.H{
		"message": "Logged out successfully",
	})
}

func global_stats(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	if role != "hod" {
		c.JSON(403, gin.H{"error": "Forbidden"})
		return
	}

	data, _ := os.ReadFile("roles.json")
	var roles map[string]string
	json.Unmarshal(data, &roles)
	
	faculty, leads := 0, 0
	for _, r := range roles {
		if r == "faculty" {
			faculty++
		} else if r == "lead" {
			leads++
		}
	}
	
	var tableExists bool
	err := auth.Conn.QueryRow(c.Request.Context(), "SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'forms')").Scan(&tableExists)
	
	formsCount := 0
	var complianceData []map[string]interface{}
	
	if err == nil && tableExists {
		auth.Conn.QueryRow(c.Request.Context(), "SELECT COUNT(*) FROM forms").Scan(&formsCount)
		
		var assigExists bool
		auth.Conn.QueryRow(c.Request.Context(), "SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'form_assignments')").Scan(&assigExists)
		
		if assigExists {
			rows, _ := auth.Conn.Query(c.Request.Context(), `
				SELECT 
					COALESCE(u.created_by, 'Global') as lead,
					CAST(COUNT(CASE WHEN a.status = 'Completed' THEN 1 END) AS INT) as completed,
					CAST(COUNT(CASE WHEN a.status = 'Pending' THEN 1 END) AS INT) as pending
				FROM form_assignments a
				JOIN forms u ON a.form_id = u.id
				GROUP BY lead
				ORDER BY completed DESC
				LIMIT 5
			`)
			if rows != nil {
				defer rows.Close()
				for rows.Next() {
					var lead string
					var comp, pend int
					rows.Scan(&lead, &comp, &pend)
					complianceData = append(complianceData, map[string]interface{}{
						"name":      strings.Split(lead, "@")[0],
						"Completed": comp,
						"Pending":   pend,
					})
				}
			}
		}
	}

	if complianceData == nil {
		complianceData = []map[string]interface{}{}
	}

	c.JSON(200, gin.H{
		"forms":     formsCount,
		"faculty":   faculty,
		"leads":     leads,
		"chartData": complianceData,
	})
}

func all_group_members(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	if role != "lead" && role != "hod" {
		c.JSON(403, gin.H{"error": "Forbidden"})
		return
	}

	data, _ := os.ReadFile("roles.json")
	var roles map[string]string
	json.Unmarshal(data, &roles)

	var members []map[string]interface{}
	id := 1
	for email, r := range roles {
		if r == "faculty" {
			members = append(members, map[string]interface{}{
				"id": id,
				"name": email,
				"formCount": 0,
				"status": "Active",
			})
			id++
		}
	}
	c.JSON(200, members)
}

type CreateFormRequest struct {
	Title       string          `json:"title"`
	Description string          `json:"description"`
	Fields      json.RawMessage `json:"fields"`
	Assignees   []string        `json:"assignees"`
}

func create_form(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	email := session.Get("email")
	if role != "lead" && role != "hod" {
		c.JSON(403, gin.H{"error": "Forbidden"})
		return
	}

	var req CreateFormRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request: " + err.Error()})
		return
	}

	fieldsStr := string(req.Fields)
	if fieldsStr == "" || fieldsStr == "null" {
		fieldsStr = "[]"
	}

	var formID int
	err := auth.Conn.QueryRow(c.Request.Context(), 
		"INSERT INTO forms (title, description, fields, created_by) VALUES ($1, $2, $3, $4) RETURNING id",
		req.Title, req.Description, fieldsStr, email).Scan(&formID)
		
	if err != nil {
		c.JSON(500, gin.H{"error": "Database error inserting form: " + err.Error()})
		return
	}

	for _, assignee := range req.Assignees {
		_, err = auth.Conn.Exec(c.Request.Context(),
			"INSERT INTO form_assignments (form_id, faculty_email) VALUES ($1, $2)",
			formID, assignee)
		if err != nil {
			c.JSON(500, gin.H{"error": "Database error assigning form: " + err.Error()})
			return
		}
	}

	c.JSON(200, gin.H{"message": "Form created successfully", "form_id": formID})
}

func assigned_forms(c *gin.Context) {
	session := sessions.Default(c)
	email := session.Get("email")

	rows, err := auth.Conn.Query(c.Request.Context(), `
		SELECT f.id, f.title, f.description, f.fields, a.id, a.status, a.assigned_at, a.completed_at
		FROM form_assignments a
		JOIN forms f ON a.form_id = f.id
		WHERE a.faculty_email = $1
		ORDER BY a.assigned_at DESC
	`, email)

	if err != nil {
		c.JSON(500, gin.H{"error": "Database error"})
		return
	}
	defer rows.Close()

	var forms []map[string]interface{}
	for rows.Next() {
		var formId, assignmentId int
		var title, desc, fieldsStr, status string
		var assignedAt time.Time
		completedAt := new(time.Time)
		
		err := rows.Scan(&formId, &title, &desc, &fieldsStr, &assignmentId, &status, &assignedAt, &completedAt)
		if err != nil {
			continue
		}
		
		var fieldsObj interface{}
		if fieldsStr != "" {
			json.Unmarshal([]byte(fieldsStr), &fieldsObj)
		}
		
		forms = append(forms, map[string]interface{}{
			"id": formId,
			"assignment_id": assignmentId,
			"title": title,
			"description": desc,
			"fields": fieldsObj,
			"status": status,
			"assigned_at": assignedAt.Format(time.RFC3339),
			"completed_at": completedAt,
		})
	}
	
	if forms == nil {
		forms = []map[string]interface{}{}
	}
	c.JSON(200, forms)
}

type SubmitFormRequest struct {
	AssignmentID int             `json:"assignment_id"`
	Responses    json.RawMessage `json:"responses"`
}

func submit_form(c *gin.Context) {
	session := sessions.Default(c)
	email := session.Get("email")

	var req SubmitFormRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	responsesStr := string(req.Responses)
	if responsesStr == "" || responsesStr == "null" {
		responsesStr = "{}"
	}

	_, err := auth.Conn.Exec(c.Request.Context(), `
		UPDATE form_assignments
		SET responses = $1, status = 'Completed', completed_at = CURRENT_TIMESTAMP
		WHERE id = $2 AND faculty_email = $3 AND status = 'Pending'
	`, responsesStr, req.AssignmentID, email)

	if err != nil {
		c.JSON(500, gin.H{"error": "Database error submitting form: " + err.Error()})
		return
	}

	c.JSON(200, gin.H{"message": "Form submitted successfully"})
}

func view_response(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	email := session.Get("email")
	
	if role != "hod" && role != "lead" {
		c.JSON(403, gin.H{"error": "Forbidden"})
		return
	}

	assignmentID := c.Query("id")
	if assignmentID == "" {
		c.JSON(400, gin.H{"error": "Missing assignment ID"})
		return
	}

	var formTitle, formDesc, facultyEmail, status string
	var fieldsStr, responsesStr string
	completedAt := new(time.Time)

	err := auth.Conn.QueryRow(c.Request.Context(), `
		SELECT f.title, f.description, f.fields, a.faculty_email, a.status, a.responses, a.completed_at
		FROM form_assignments a
		JOIN forms f ON a.form_id = f.id
		WHERE a.id = $1
	`, assignmentID).Scan(&formTitle, &formDesc, &fieldsStr, &facultyEmail, &status, &responsesStr, &completedAt)

	if err != nil {
		c.JSON(404, gin.H{"error": "Assignment not found"})
		return
	}
	
	// Optional security: Lead can only view their own form templates
	if role == "lead" {
		var isOwner bool
		auth.Conn.QueryRow(c.Request.Context(), `
			SELECT EXISTS (
				SELECT 1 FROM form_assignments a 
				JOIN forms f ON a.form_id = f.id 
				WHERE a.id = $1 AND f.created_by = $2
			)
		`, assignmentID, email).Scan(&isOwner)
		if !isOwner {
			c.JSON(403, gin.H{"error": "Forbidden"})
			return
		}
	}

	var fieldsObj, responsesObj interface{}
	if fieldsStr != "" { json.Unmarshal([]byte(fieldsStr), &fieldsObj) }
	if responsesStr != "" { json.Unmarshal([]byte(responsesStr), &responsesObj) }

	c.JSON(200, gin.H{
		"title": formTitle,
		"description": formDesc,
		"faculty_email": facultyEmail,
		"status": status,
		"completed_at": completedAt,
		"fields": fieldsObj,
		"responses": responsesObj,
	})
}

func get_history(c *gin.Context) {
	session := sessions.Default(c)
	role := session.Get("role")
	email := session.Get("email")

	var query string
	var args []interface{}

	if role == "hod" {
		query = `
			SELECT a.id, f.title, 'Completed by ' || a.faculty_email as type, a.completed_at as date 
			FROM form_assignments a 
			JOIN forms f ON a.form_id = f.id 
			WHERE a.status = 'Completed'
			ORDER BY a.completed_at DESC
		`
	} else if role == "lead" {
		query = `
			SELECT a.id, f.title, 'Completed by ' || a.faculty_email as type, a.completed_at as date 
			FROM form_assignments a 
			JOIN forms f ON a.form_id = f.id 
			WHERE a.status = 'Completed' AND f.created_by = $1
			UNION ALL
			SELECT id, title, 'Template Created' as type, created_at as date 
			FROM forms 
			WHERE created_by = $1
			ORDER BY date DESC
		`
		args = append(args, email)
	} else {
		query = `
			SELECT f.id, f.title, 
				CASE WHEN a.status = 'Completed' THEN 'Status: Completed' ELSE 'Status: Received Assignment' END as type,
				CASE WHEN a.status = 'Completed' THEN a.completed_at ELSE a.assigned_at END as date
			FROM form_assignments a 
			JOIN forms f ON a.form_id = f.id 
			WHERE a.faculty_email = $1 
			ORDER BY date DESC
		`
		args = append(args, email)
	}

	rows, err := auth.Conn.Query(c.Request.Context(), query, args...)
	if err != nil {
		c.JSON(500, gin.H{"error": "Database error: " + err.Error()})
		return
	}
	defer rows.Close()

	var events []map[string]interface{}
	for rows.Next() {
		var id int
		var title, eventType string
		var eventDate time.Time
		if err := rows.Scan(&id, &title, &eventType, &eventDate); err == nil {
			events = append(events, map[string]interface{}{
				"id": id,
				"title": title,
				"type": eventType,
				"date": eventDate.Format(time.RFC3339),
			})
		}
	}
	
	if events == nil {
		events = []map[string]interface{}{}
	}
	c.JSON(200, events)
}
