package app

import (
	"clean-architecture-starter/backend/internal/config"
	"clean-architecture-starter/backend/pkg/middleware"
	"clean-architecture-starter/backend/pkg/server"
	"github.com/gofiber/fiber/v3"
	"go.uber.org/zap"
)

func New(cfg config.Config, logger *zap.Logger) *fiber.App {
	application := server.New(logger)
	middleware.Register(application, cfg.FrontendOrigin, logger)
	return application
}
