package main

import (
	"fmt"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

type clientLimiter struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var (
	limiters = make(map[string]*clientLimiter)
	mu       sync.Mutex
)

func init() {
	go func() {
		for {
			time.Sleep(10 * time.Minute)
			mu.Lock()
			for k, v := range limiters {
				if time.Since(v.lastSeen) > 30*time.Minute {
					delete(limiters, k)
				}
			}
			mu.Unlock()
		}
	}()
}

func getLimiter(key string, r rate.Limit, burst int) *rate.Limiter {
	mu.Lock()
	defer mu.Unlock()

	if c, exists := limiters[key]; exists {
		c.lastSeen = time.Now()
		return c.limiter
	}

	l := rate.NewLimiter(r, burst)
	limiters[key] = &clientLimiter{limiter: l, lastSeen: time.Now()}
	return l
}

func (app *application) RateLimitMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		var key string
		var r rate.Limit
		var burst int

		if rawID, exists := c.Get("user_id"); exists {
			key = fmt.Sprintf("user:%d", rawID.(int))
			r = rate.Every(2 * time.Minute)
			burst = 15
		} else {
			key = "ip:" + c.ClientIP()
			r = rate.Every(10 * time.Minute)
			burst = 3
		}

		if !getLimiter(key, r, burst).Allow() {
			msg := "Rate limit reached. Sign up for a higher limit or try again later."
			if _, exists := c.Get("user_id"); exists {
				msg = "Rate limit reached. Please wait a couple of minutes before creating more links."
			}
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": msg})
			return
		}

		c.Next()
	}
}