package config

import (
	"errors"
	"fmt"
	"net/url"
	"strconv"
	"strings"
)

type Config struct {
	Port           int
	FrontendOrigin string
	LogLevel       string
}

func Parse(getenv func(string) string) (Config, error) {
	port, err := strconv.Atoi(getenv("PORT"))
	if err != nil || port < 1 || port > 65535 {
		return Config{}, errors.New("PORT must be a valid TCP port")
	}
	origin := getenv("FRONTEND_ORIGIN")
	u, err := url.Parse(origin)
	if err != nil || u == nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" || u.User != nil || u.Path != "" || u.RawQuery != "" || u.Fragment != "" || strings.Contains(u.Host, "*") {
		return Config{}, errors.New("FRONTEND_ORIGIN must be an explicit HTTP(S) origin")
	}
	level := getenv("LOG_LEVEL")
	switch level {
	case "debug", "info", "warn", "error":
	default:
		return Config{}, fmt.Errorf("LOG_LEVEL must be debug, info, warn or error")
	}
	return Config{Port: port, FrontendOrigin: origin, LogLevel: level}, nil
}
