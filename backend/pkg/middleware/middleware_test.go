package middleware

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v3"
	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
	"go.uber.org/zap/zaptest/observer"
)

func TestCorsAndRequestID(t *testing.T) {
	app := fiber.New()
	Register(app, "http://localhost:3000", zap.NewNop())
	app.Get("/", func(c fiber.Ctx) error { return c.SendStatus(204) })
	for _, tt := range []struct {
		origin  string
		allowed bool
	}{{"http://localhost:3000", true}, {"https://other.test", false}} {
		request := httptest.NewRequest("GET", "/", nil)
		request.Header.Set("Origin", tt.origin)
		response, err := app.Test(request)
		if err != nil {
			t.Fatal(err)
		}
		if err := response.Body.Close(); err != nil {
			t.Fatal(err)
		}
		if (response.Header.Get("Access-Control-Allow-Origin") == tt.origin) != tt.allowed {
			t.Fatalf("origin %s not handled", tt.origin)
		}
		if response.Header.Get("X-Request-ID") == "" {
			t.Fatal("request ID missing")
		}
	}
}

func TestRecover(t *testing.T) {
	app := fiber.New()
	Register(app, "http://localhost:3000", zap.NewNop())
	app.Get("/panic", func(c fiber.Ctx) error { panic("failure") })
	response, err := app.Test(httptest.NewRequest("GET", "/panic", nil))
	if err != nil {
		t.Fatal(err)
	}
	defer func() {
		if err := response.Body.Close(); err != nil {
			t.Error(err)
		}
	}()
	if response.StatusCode != 500 {
		t.Fatalf("status = %d", response.StatusCode)
	}
}

func TestRequestLog(t *testing.T) {
	core, recorded := observer.New(zapcore.InfoLevel)
	app := fiber.New()
	Register(app, "http://localhost:3000", zap.New(core))
	app.Get("/", func(c fiber.Ctx) error { return c.SendStatus(204) })
	response, err := app.Test(httptest.NewRequest("GET", "/", nil))
	if err != nil {
		t.Fatal(err)
	}
	if err := response.Body.Close(); err != nil {
		t.Fatal(err)
	}
	if recorded.Len() != 1 {
		t.Fatalf("log count = %d", recorded.Len())
	}
	fields := recorded.All()[0].ContextMap()
	for _, key := range []string{"request_id", "method", "path", "status", "latency", "ip"} {
		if _, ok := fields[key]; !ok {
			t.Fatalf("missing log field %s", key)
		}
	}
}
