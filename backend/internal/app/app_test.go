package app

import (
	"net/http/httptest"
	"testing"

	"clean-architecture-starter/backend/internal/config"
	"go.uber.org/zap"
)

func TestNewWithoutListener(t *testing.T) {
	application := New(config.Config{Port: 8080, FrontendOrigin: "http://localhost:3000", LogLevel: "info"}, zap.NewNop())
	response, err := application.Test(httptest.NewRequest("GET", "/missing", nil))
	if err != nil {
		t.Fatal(err)
	}
	defer func() {
		if err := response.Body.Close(); err != nil {
			t.Error(err)
		}
	}()
	if response.StatusCode != 404 {
		t.Fatalf("status = %d", response.StatusCode)
	}
}
