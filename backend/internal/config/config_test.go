package config

import (
	"strings"
	"testing"
)

func TestParse(t *testing.T) {
	tests := []struct {
		name    string
		values  map[string]string
		wantKey string
	}{
		{"valid", map[string]string{"PORT": "8080", "FRONTEND_ORIGIN": "http://localhost:3000", "LOG_LEVEL": "info"}, ""},
		{"missing port", map[string]string{"FRONTEND_ORIGIN": "http://localhost:3000", "LOG_LEVEL": "info"}, "PORT"},
		{"bad port", map[string]string{"PORT": "0", "FRONTEND_ORIGIN": "http://localhost:3000", "LOG_LEVEL": "info"}, "PORT"},
		{"wildcard", map[string]string{"PORT": "8080", "FRONTEND_ORIGIN": "*", "LOG_LEVEL": "info"}, "FRONTEND_ORIGIN"},
		{"origin path", map[string]string{"PORT": "8080", "FRONTEND_ORIGIN": "https://example.test/path", "LOG_LEVEL": "info"}, "FRONTEND_ORIGIN"},
		{"bad level", map[string]string{"PORT": "8080", "FRONTEND_ORIGIN": "https://example.test", "LOG_LEVEL": "trace"}, "LOG_LEVEL"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := Parse(func(key string) string { return tt.values[key] })
			if tt.wantKey == "" && err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if tt.wantKey != "" && (err == nil || !strings.Contains(err.Error(), tt.wantKey)) {
				t.Fatalf("want error naming %s, got %v", tt.wantKey, err)
			}
			if err != nil && strings.Contains(err.Error(), "example.test/path") {
				t.Fatal("error leaked value")
			}
		})
	}
}
