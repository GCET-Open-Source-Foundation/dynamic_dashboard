package main

import "github.com/gin-gonic/gin"

func route_home(c *gin.Context) {
	c.File("../static/home/index.html")
}

func route_login(c *gin.Context) {
	c.File("../static/login/index.html")
}

func route_register(c *gin.Context) {
	c.File("../static/register/index.html")
}
