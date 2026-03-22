package main

import (
	"github.com/gin-gonic/gin"
)

func register_routes(r *gin.Engine) {
	/*
	 * Static sites
	 */
	r.Static("/static", "../static")

	/*
	 * Routes
	 */
	ui := r.Group("/")
	{
		ui.GET("/", route_home)
		ui.GET("/login", route_login)
		ui.GET("/register", route_register)
	}

	api := r.Group("/api")
	{
		api.GET("/dev/otp", func(c *gin.Context) {
			var code string
			err := auth.Conn.QueryRow(c.Request.Context(), "SELECT code FROM otps ORDER BY expires_at DESC LIMIT 1").Scan(&code)
			if err != nil {
				c.JSON(500, gin.H{"error": err.Error()})
				return
			}
			c.JSON(200, gin.H{"otp": code})
		})
		api.POST("/otp", send_otp)
		api.POST("/request-otp", send_otp)
		api.POST("/login", login_user)
		api.GET("/getuser", getuser)
		api.GET("/ishod", issudo)
		api.GET("/islead", isadmin)
		api.POST("/logout", logout)
		api.GET("/stats", global_stats)
		api.GET("/all_group_members", all_group_members)
		api.GET("/assigned_forms", assigned_forms)
		api.GET("/history", get_history)
		api.POST("/forms", create_form)
		api.POST("/submit_form", submit_form)
		api.GET("/view_response", view_response)
	}
}
