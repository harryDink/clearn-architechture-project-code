package main

import (
	"os"
	"strconv"

	"clean-architecture-starter/backend/internal/app"
	"clean-architecture-starter/backend/internal/config"
	"clean-architecture-starter/backend/pkg/logger"
	"go.uber.org/zap"
)

func main() {
	cfg, err := config.Parse(os.Getenv)
	if err != nil {
		startupLogger, loggerErr := logger.New("error", true)
		if loggerErr != nil {
			os.Exit(1)
		}
		startupLogger.Fatal("invalid configuration", zap.Error(err))
	}
	production := os.Getenv("APP_ENV") == "production"
	log, err := logger.New(cfg.LogLevel, production)
	if err != nil {
		zap.NewExample().Fatal("initialize logger", zap.Error(err))
	}
	defer func() { _ = log.Sync() }()
	application := app.New(cfg, log)
	address := ":" + strconv.Itoa(cfg.Port)
	log.Info("server starting", zap.String("address", address))
	if err := application.Listen(address); err != nil {
		log.Fatal("server stopped", zap.Error(err))
	}
}
