package server

import (
	"errors"

	"github.com/gofiber/fiber/v3"
	"go.uber.org/zap"
)

func New(logger *zap.Logger) *fiber.App {
	return fiber.New(fiber.Config{ErrorHandler: func(c fiber.Ctx, err error) error {
		status := fiber.StatusInternalServerError
		var fiberError *fiber.Error
		if errors.As(err, &fiberError) {
			status = fiberError.Code
		}
		code, message := "INTERNAL_ERROR", "Internal server error"
		if status == fiber.StatusNotFound {
			code, message = "NOT_FOUND", "Not found"
		}
		requestLogger := logger
		if child, ok := c.Locals("logger").(*zap.Logger); ok {
			requestLogger = child
		}
		requestLogger.Error("request failed", zap.Error(err), zap.Int("status", status), zap.String("path", c.Path()))
		return c.Status(status).JSON(fiber.Map{"error": fiber.Map{"code": code, "message": message}})
	}})
}
