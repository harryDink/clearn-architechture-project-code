package app

import (
	"github.com/gofiber/fiber/v3"
	"go.uber.org/zap"
	"land-clearance-management/backend/internal/config"
	"land-clearance-management/backend/pkg/middleware"
	"land-clearance-management/backend/pkg/server"
)

func New(cfg config.Config, logger *zap.Logger) *fiber.App {
	application := server.New(logger)
	middleware.Register(application, cfg.FrontendOrigin, logger)
	return application
}
