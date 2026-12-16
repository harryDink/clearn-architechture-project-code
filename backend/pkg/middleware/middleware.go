package middleware

import (
	"errors"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/recover"
	"github.com/gofiber/fiber/v3/middleware/requestid"
	"go.uber.org/zap"
)

func Register(app *fiber.App, frontendOrigin string, logger *zap.Logger) {
	app.Use(recover.New())
	app.Use(requestid.New())
	app.Use(cors.New(cors.Config{AllowOrigins: []string{frontendOrigin}}))
	app.Use(func(c fiber.Ctx) error {
		started := time.Now()
		id := requestid.FromContext(c)
		requestLogger := logger.With(zap.String("request_id", id))
		c.Locals("logger", requestLogger)
		err := c.Next()
		status := c.Response().StatusCode()
		if err != nil {
			status = fiber.StatusInternalServerError
			var fiberError *fiber.Error
			if errors.As(err, &fiberError) {
				status = fiberError.Code
			}
		}
		requestLogger.Info("request", zap.String("method", c.Method()), zap.String("path", c.Path()), zap.Int("status", status), zap.Duration("latency", time.Since(started)), zap.String("ip", c.IP()))
		return err
	})
}
